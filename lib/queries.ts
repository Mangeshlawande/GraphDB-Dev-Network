// lib/queries.ts
// All Cypher access for the app lives here. Every query is parameterized
// (no string interpolation of user input into Cypher, ever) and every
// session is opened/closed through withSession() so connections are
// always cleaned up, including on error.

import { Node, Path } from "neo4j-driver";
import { withSession } from "./cognodb";
import { nodeProps, toNumber } from "./utils";
import {
  Developer,
  DeveloperDetail,
  DeveloperListItem,
  Skill,
  Project,
  Technology,
  Company,
  ConnectedDeveloper,
  Recommendation,
  DashboardStats,
} from "./types";
import { NotFoundError } from "./utils";

/** 1. List all developers with lightweight aggregate counts, for the home grid. */
export async function listDevelopers(): Promise<DeveloperListItem[]> {
  return withSession(async (session) => {
    const result = await session.run(
      `MATCH (d:Developer) OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill) OPTIONAL MATCH (d)-[:BUILT]->(p:Project) RETURN d, count(DISTINCT s) AS skillCount, count(DISTINCT p) AS projectCount ORDER BY d.name`
    );
    return result.records.map((record) => {
      // Type guard validation
      if (!record) throw new Error("Unexpected empty record encountered");
      const developer = nodeProps<Developer>(record.get("d") as Node);
      return {
        ...developer,
        skillCount: toNumber(record.get("skillCount")),
        projectCount: toNumber(record.get("projectCount")),
      };
    });
  });
}

/** 2 + 3. Full developer detail: profile, skills, projects, and the
 * 2-hop traversal from Project -> Technology (mandatory multi-hop query),
 * plus companies and direct connections for the detail page. */
export async function getDeveloperDetail(id: string): Promise<DeveloperDetail> {
  return withSession(async (session) => {
    const devResult = await session.run(
      `MATCH (d:Developer {id: $id}) OPTIONAL MATCH (d)-[k:KNOWS]->(s:Skill) OPTIONAL MATCH (d)-[:BUILT]->(p:Project) RETURN d, collect(DISTINCT { name: s.name, category: s.category, level: k.level }) AS skills, collect(DISTINCT p) AS projects`,
      { id }
    );

    if (devResult.records.length === 0) {
      throw new NotFoundError(`Developer with id "${id}" was not found.`);
    }
    const record = devResult.records[0];
    if (!record) {
      throw new NotFoundError(`Developer with id "${id}" was not found.`);
    }

    const developerNode = record.get("d") as Node | null;
    if (!developerNode) {
      throw new NotFoundError(`Developer with id "${id}" was not found.`);
    }
    const developer = nodeProps<Developer>(developerNode);

    const skills = (record.get("skills") as Array<Record<string, unknown>>)
      .filter((s) => s && s.name)
      .map((s) => ({
        name: s.name as string,
        category: s.category as string,
        level: (s.level as string | undefined) ?? undefined,
      })) as Skill[];

    const projects = (record.get("projects") as Array<Node | null>)
      .filter((p): p is Node => p !== null)
      .map((p) => nodeProps<Project>(p));

    // Mandatory 2-hop traversal: Developer -> Project -> Technology
    const techResult = await session.run(
      `MATCH (d:Developer {id: $id})-[:BUILT]->(:Project)-[:USES]->(t:Technology) RETURN DISTINCT t.name AS name, t.type AS type ORDER BY t.name`,
      { id }
    );
    const technologies: Technology[] = techResult.records.map((r) => {
      if (!r) throw new Error("Unexpected empty record encountered");
      return {
        name: r.get("name") as string,
        type: r.get("type") as string,
      };
    });

    const companyResult = await session.run(
      `MATCH (d:Developer {id: $id})-[w:WORKED_WITH]->(c:Company) RETURN c.name AS name, c.industry AS industry, w.from AS from, w.to AS to ORDER BY w.from DESC`,
      { id }
    );
    const companies: Company[] = companyResult.records.map((r) => {
      if (!r) throw new Error("Unexpected empty record encountered");
      return {
        name: r.get("name") as string,
        industry: r.get("industry") as string,
        from: toNumber(r.get("from")),
        to: r.get("to") === null ? undefined : toNumber(r.get("to")),
      };
    });

    const connectionResult = await session.run(
      `MATCH (d:Developer {id: $id})-[c:CONNECTED_TO]-(other:Developer) RETURN DISTINCT other.id AS id, other.name AS name, other.role AS role, c.strength AS strength ORDER BY strength DESC`,
      { id }
    );
    const connections: ConnectedDeveloper[] = connectionResult.records.map((r) => {
      if (!r) throw new Error("Unexpected empty record encountered");
      return {
        id: r.get("id") as string,
        name: r.get("name") as string,
        role: r.get("role") as string,
        strength: toNumber(r.get("strength")),
      };
    });

    return { developer, skills, projects, technologies, companies, connections };
  });
}

/** 4. Recommendation query: developers who share the most skills. */
export async function getRecommendations(id: string): Promise<Recommendation[]> {
  return withSession(async (session) => {
    const result = await session.run(
      `MATCH (d:Developer {id: $id})-[:KNOWS]->(s:Skill)<-[:KNOWS]-(other:Developer) WHERE d <> other RETURN other.id AS id, other.name AS name, other.role AS role, count(s) AS sharedSkills ORDER BY sharedSkills DESC LIMIT 5`,
      { id }
    );
    return result.records.map((r) => {
      if (!r) throw new Error("Unexpected empty record encountered");
      return {
        id: r.get("id") as string,
        name: r.get("name") as string,
        role: r.get("role") as string,
        sharedSkills: toNumber(r.get("sharedSkills")),
      };
    });
  });
}

/** 5. Connection network — variable-length traversal, 1 to 3 hops. */
export async function getConnectionNetwork(id: string): Promise<Path[]> {
  return withSession(async (session) => {
    const result = await session.run(
      `MATCH path = (d:Developer {id: $id})-[:CONNECTED_TO*1..3]-(network) RETURN path LIMIT 20`,
      { id }
    );
    return result.records.map((r) => {
      if (!r) throw new Error("Unexpected empty record encountered");
      return r.get("path") as Path;
    });
  });
}

/** Dashboard statistics for the home page stat cards. */
export async function getStats(): Promise<DashboardStats> {
  return withSession(async (session) => {
    const result = await session.run(
      `MATCH (d:Developer) WITH count(DISTINCT d) AS developerCount MATCH (s:Skill) WITH developerCount, count(DISTINCT s) AS skillCount MATCH (p:Project) WITH developerCount, skillCount, count(DISTINCT p) AS projectCount MATCH (t:Technology) WITH developerCount, skillCount, projectCount, count(DISTINCT t) AS technologyCount MATCH (c:Company) WITH developerCount, skillCount, projectCount, technologyCount, count(DISTINCT c) AS companyCount MATCH ()-[r:CONNECTED_TO]->() RETURN developerCount, skillCount, projectCount, technologyCount, companyCount, count(r) AS connectionCount`
    );
    if (result.records.length === 0) {
      return {
        developerCount: 0,
        skillCount: 0,
        projectCount: 0,
        technologyCount: 0,
        companyCount: 0,
        connectionCount: 0,
      };
    }
    const r = result.records[0];
    if (!r) {
      return {
        developerCount: 0,
        skillCount: 0,
        projectCount: 0,
        technologyCount: 0,
        companyCount: 0,
        connectionCount: 0,
      };
    }
    return {
      developerCount: toNumber(r.get("developerCount")),
      skillCount: toNumber(r.get("skillCount")),
      projectCount: toNumber(r.get("projectCount")),
      technologyCount: toNumber(r.get("technologyCount")),
      companyCount: toNumber(r.get("companyCount")),
      connectionCount: toNumber(r.get("connectionCount")),
    };
  });
}

/** Simple case-insensitive search across name / role / location, for the search bar. */
export async function searchDevelopers(term: string): Promise<DeveloperListItem[]> {
  return withSession(async (session) => {
    const result = await session.run(
      `MATCH (d:Developer) WHERE toLower(d.name) CONTAINS toLower($term) OR toLower(d.role) CONTAINS toLower($term) OR toLower(d.location) CONTAINS toLower($term) OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill) OPTIONAL MATCH (d)-[:BUILT]->(p:Project) RETURN d, count(DISTINCT s) AS skillCount, count(DISTINCT p) AS projectCount ORDER BY d.name`,
      { term }
    );
    return result.records.map((record) => {
      if (!record) throw new Error("Unexpected empty record encountered");
      const developer = nodeProps<Developer>(record.get("d") as Node);
      return {
        ...developer,
        skillCount: toNumber(record.get("skillCount")),
        projectCount: toNumber(record.get("projectCount")),
      };
    });
  });
}
