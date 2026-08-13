// scripts/seed.ts
// Connects to CognoDB, wipes existing graph data, and inserts a
// realistic 15-developer knowledge graph: skills, projects,
// technologies, companies, and developer connections.
//
// Run with: npm run seed

import "dotenv/config";
import neo4j from "neo4j-driver";

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME;
const password = process.env.COGNODB_PASSWORD;

if (!uri || !username || !password) {
  console.error(
    "Missing COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD. " +
      "Copy .env.example to .env.local (or export them) before seeding."
  );
  process.exit(1);
}

const driver = neo4j.driver(uri, neo4j.auth.basic(username, password));

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

const developers = [
  { id: "dev-01", name: "Ananya Rao", role: "Backend Engineer", experience: 6, location: "Bengaluru, IN" },
  { id: "dev-02", name: "Marcus Webb", role: "Frontend Engineer", experience: 4, location: "Austin, US" },
  { id: "dev-03", name: "Sofia Reyes", role: "Full Stack Engineer", experience: 7, location: "Madrid, ES" },
  { id: "dev-04", name: "Kenji Watanabe", role: "Data Engineer", experience: 5, location: "Tokyo, JP" },
  { id: "dev-05", name: "Priya Nair", role: "ML Engineer", experience: 3, location: "Pune, IN" },
  { id: "dev-06", name: "Daniel Cohen", role: "DevOps Engineer", experience: 8, location: "Tel Aviv, IL" },
  { id: "dev-07", name: "Chiamaka Obi", role: "Frontend Engineer", experience: 2, location: "Lagos, NG" },
  { id: "dev-08", name: "Liam O'Sullivan", role: "Backend Engineer", experience: 9, location: "Dublin, IE" },
  { id: "dev-09", name: "Yuki Tanaka", role: "Mobile Engineer", experience: 4, location: "Osaka, JP" },
  { id: "dev-10", name: "Isabella Conti", role: "Full Stack Engineer", experience: 5, location: "Milan, IT" },
  { id: "dev-11", name: "Noah Kim", role: "Platform Engineer", experience: 6, location: "Seoul, KR" },
  { id: "dev-12", name: "Fatima Al-Sayed", role: "Data Scientist", experience: 4, location: "Dubai, AE" },
  { id: "dev-13", name: "Lucas Bergström", role: "Backend Engineer", experience: 3, location: "Stockholm, SE" },
  { id: "dev-14", name: "Grace Mensah", role: "Frontend Engineer", experience: 5, location: "Accra, GH" },
  { id: "dev-15", name: "Tomasz Nowak", role: "Solutions Architect", experience: 10, location: "Warsaw, PL" },
];

const skills = [
  { name: "TypeScript", category: "language" },
  { name: "Python", category: "language" },
  { name: "Go", category: "language" },
  { name: "Java", category: "language" },
  { name: "Rust", category: "language" },
  { name: "React", category: "framework" },
  { name: "Next.js", category: "framework" },
  { name: "Django", category: "framework" },
  { name: "Spring Boot", category: "framework" },
  { name: "Express", category: "framework" },
  { name: "GraphQL", category: "framework" },
  { name: "PostgreSQL", category: "database" },
  { name: "MongoDB", category: "database" },
  { name: "Neo4j", category: "database" },
  { name: "Redis", category: "database" },
  { name: "AWS", category: "cloud" },
  { name: "Azure", category: "cloud" },
  { name: "GCP", category: "cloud" },
  { name: "Kubernetes", category: "cloud" },
  { name: "Docker", category: "tool" },
  { name: "Terraform", category: "tool" },
  { name: "CI/CD", category: "tool" },
  { name: "TensorFlow", category: "tool" },
  { name: "Kafka", category: "tool" },
  { name: "GraphDB Design", category: "tool" },
];

const projects = [
  { id: "proj-01", name: "Orbit CRM", description: "Relationship-graph CRM for sales teams.", difficulty: "hard" },
  { id: "proj-02", name: "PulseBoard", description: "Real-time analytics dashboard for SaaS metrics.", difficulty: "medium" },
  { id: "proj-03", name: "Nimbus Auth", description: "Multi-tenant auth and identity service.", difficulty: "hard" },
  { id: "proj-04", name: "TrailMap", description: "Geospatial route-planning mobile app.", difficulty: "medium" },
  { id: "proj-05", name: "Ledger Lite", description: "Lightweight double-entry accounting API.", difficulty: "easy" },
  { id: "proj-06", name: "Recipe Graph", description: "Ingredient-substitution graph explorer.", difficulty: "medium" },
  { id: "proj-07", name: "StreamSort", description: "Kafka-based event pipeline for order processing.", difficulty: "hard" },
  { id: "proj-08", name: "InsightML", description: "Churn-prediction model serving pipeline.", difficulty: "hard" },
  { id: "proj-09", name: "DevConnect", description: "Social network for open-source contributors.", difficulty: "medium" },
  { id: "proj-10", name: "GreenGrid", description: "IoT dashboard for renewable energy monitoring.", difficulty: "medium" },
];

const technologies = [
  { name: "React", type: "frontend" },
  { name: "Next.js", type: "frontend" },
  { name: "Node.js", type: "backend" },
  { name: "Django", type: "backend" },
  { name: "Spring Boot", type: "backend" },
  { name: "PostgreSQL", type: "database" },
  { name: "MongoDB", type: "database" },
  { name: "Neo4j", type: "database" },
  { name: "Redis", type: "database" },
  { name: "Kafka", type: "infra" },
  { name: "Docker", type: "infra" },
  { name: "Kubernetes", type: "infra" },
  { name: "AWS Lambda", type: "cloud" },
  { name: "TensorFlow", type: "ml" },
  { name: "GraphQL", type: "api" },
];

const companies = [
  { name: "Fluxbase", industry: "Developer Tools" },
  { name: "Northwind Analytics", industry: "Data & AI" },
  { name: "Vaultree Systems", industry: "Fintech" },
  { name: "Orbital Health", industry: "Healthtech" },
  { name: "Greenline Energy", industry: "Climate Tech" },
];

// Each developer knows 4-6 skills, at a level.
const knowsLevels = ["beginner", "intermediate", "advanced", "expert"];
const developerSkills: Array<{ dev: string; skill: string; level: string }> = [
  { dev: "dev-01", skill: "Go", level: "expert" },
  { dev: "dev-01", skill: "PostgreSQL", level: "advanced" },
  { dev: "dev-01", skill: "Docker", level: "advanced" },
  { dev: "dev-01", skill: "Kafka", level: "intermediate" },
  { dev: "dev-01", skill: "AWS", level: "advanced" },
  { dev: "dev-02", skill: "TypeScript", level: "expert" },
  { dev: "dev-02", skill: "React", level: "expert" },
  { dev: "dev-02", skill: "Next.js", level: "advanced" },
  { dev: "dev-02", skill: "GraphQL", level: "intermediate" },
  { dev: "dev-03", skill: "TypeScript", level: "advanced" },
  { dev: "dev-03", skill: "React", level: "advanced" },
  { dev: "dev-03", skill: "Express", level: "advanced" },
  { dev: "dev-03", skill: "MongoDB", level: "intermediate" },
  { dev: "dev-03", skill: "Docker", level: "intermediate" },
  { dev: "dev-04", skill: "Python", level: "expert" },
  { dev: "dev-04", skill: "Kafka", level: "advanced" },
  { dev: "dev-04", skill: "PostgreSQL", level: "advanced" },
  { dev: "dev-04", skill: "Azure", level: "intermediate" },
  { dev: "dev-05", skill: "Python", level: "advanced" },
  { dev: "dev-05", skill: "TensorFlow", level: "advanced" },
  { dev: "dev-05", skill: "GraphDB Design", level: "intermediate" },
  { dev: "dev-05", skill: "Neo4j", level: "intermediate" },
  { dev: "dev-06", skill: "Terraform", level: "expert" },
  { dev: "dev-06", skill: "Kubernetes", level: "expert" },
  { dev: "dev-06", skill: "AWS", level: "advanced" },
  { dev: "dev-06", skill: "CI/CD", level: "expert" },
  { dev: "dev-06", skill: "Docker", level: "expert" },
  { dev: "dev-07", skill: "TypeScript", level: "intermediate" },
  { dev: "dev-07", skill: "React", level: "advanced" },
  { dev: "dev-07", skill: "Next.js", level: "intermediate" },
  { dev: "dev-08", skill: "Java", level: "expert" },
  { dev: "dev-08", skill: "Spring Boot", level: "expert" },
  { dev: "dev-08", skill: "PostgreSQL", level: "advanced" },
  { dev: "dev-08", skill: "Redis", level: "advanced" },
  { dev: "dev-09", skill: "TypeScript", level: "advanced" },
  { dev: "dev-09", skill: "React", level: "intermediate" },
  { dev: "dev-09", skill: "GCP", level: "intermediate" },
  { dev: "dev-10", skill: "Python", level: "advanced" },
  { dev: "dev-10", skill: "Django", level: "advanced" },
  { dev: "dev-10", skill: "React", level: "intermediate" },
  { dev: "dev-10", skill: "PostgreSQL", level: "intermediate" },
  { dev: "dev-11", skill: "Go", level: "advanced" },
  { dev: "dev-11", skill: "Kubernetes", level: "advanced" },
  { dev: "dev-11", skill: "Docker", level: "expert" },
  { dev: "dev-11", skill: "Terraform", level: "intermediate" },
  { dev: "dev-12", skill: "Python", level: "expert" },
  { dev: "dev-12", skill: "TensorFlow", level: "advanced" },
  { dev: "dev-12", skill: "GraphDB Design", level: "advanced" },
  { dev: "dev-13", skill: "Rust", level: "advanced" },
  { dev: "dev-13", skill: "Go", level: "intermediate" },
  { dev: "dev-13", skill: "PostgreSQL", level: "intermediate" },
  { dev: "dev-14", skill: "TypeScript", level: "advanced" },
  { dev: "dev-14", skill: "React", level: "expert" },
  { dev: "dev-14", skill: "GraphQL", level: "intermediate" },
  { dev: "dev-15", skill: "AWS", level: "expert" },
  { dev: "dev-15", skill: "Azure", level: "advanced" },
  { dev: "dev-15", skill: "GCP", level: "advanced" },
  { dev: "dev-15", skill: "Kubernetes", level: "advanced" },
  { dev: "dev-15", skill: "Neo4j", level: "intermediate" },
];

const developerProjects: Array<{ dev: string; project: string; year: number }> = [
  { dev: "dev-01", project: "proj-01", year: 2023 },
  { dev: "dev-01", project: "proj-07", year: 2024 },
  { dev: "dev-02", project: "proj-02", year: 2023 },
  { dev: "dev-02", project: "proj-09", year: 2024 },
  { dev: "dev-03", project: "proj-01", year: 2022 },
  { dev: "dev-03", project: "proj-05", year: 2023 },
  { dev: "dev-04", project: "proj-07", year: 2023 },
  { dev: "dev-04", project: "proj-08", year: 2024 },
  { dev: "dev-05", project: "proj-08", year: 2024 },
  { dev: "dev-05", project: "proj-06", year: 2023 },
  { dev: "dev-06", project: "proj-03", year: 2022 },
  { dev: "dev-06", project: "proj-10", year: 2024 },
  { dev: "dev-07", project: "proj-09", year: 2024 },
  { dev: "dev-08", project: "proj-03", year: 2021 },
  { dev: "dev-08", project: "proj-05", year: 2023 },
  { dev: "dev-09", project: "proj-04", year: 2023 },
  { dev: "dev-10", project: "proj-06", year: 2023 },
  { dev: "dev-10", project: "proj-02", year: 2024 },
  { dev: "dev-11", project: "proj-10", year: 2024 },
  { dev: "dev-11", project: "proj-03", year: 2022 },
  { dev: "dev-12", project: "proj-08", year: 2024 },
  { dev: "dev-13", project: "proj-05", year: 2023 },
  { dev: "dev-14", project: "proj-09", year: 2024 },
  { dev: "dev-14", project: "proj-02", year: 2023 },
  { dev: "dev-15", project: "proj-03", year: 2021 },
  { dev: "dev-15", project: "proj-10", year: 2024 },
];

const projectTechnologies: Array<{ project: string; tech: string }> = [
  { project: "proj-01", tech: "Neo4j" },
  { project: "proj-01", tech: "Node.js" },
  { project: "proj-01", tech: "React" },
  { project: "proj-02", tech: "React" },
  { project: "proj-02", tech: "PostgreSQL" },
  { project: "proj-03", tech: "Spring Boot" },
  { project: "proj-03", tech: "PostgreSQL" },
  { project: "proj-03", tech: "Redis" },
  { project: "proj-04", tech: "React" },
  { project: "proj-04", tech: "MongoDB" },
  { project: "proj-05", tech: "Django" },
  { project: "proj-05", tech: "PostgreSQL" },
  { project: "proj-06", tech: "Neo4j" },
  { project: "proj-06", tech: "GraphQL" },
  { project: "proj-07", tech: "Kafka" },
  { project: "proj-07", tech: "Docker" },
  { project: "proj-07", tech: "Kubernetes" },
  { project: "proj-08", tech: "TensorFlow" },
  { project: "proj-08", tech: "AWS Lambda" },
  { project: "proj-09", tech: "Next.js" },
  { project: "proj-09", tech: "GraphQL" },
  { project: "proj-10", tech: "Kubernetes" },
  { project: "proj-10", tech: "AWS Lambda" },
  { project: "proj-10", tech: "MongoDB" },
];

const developerCompanies: Array<{ dev: string; company: string; from: number; to?: number }> = [
  { dev: "dev-01", company: "Fluxbase", from: 2020 },
  { dev: "dev-02", company: "Northwind Analytics", from: 2021 },
  { dev: "dev-03", company: "Fluxbase", from: 2019, to: 2023 },
  { dev: "dev-03", company: "Vaultree Systems", from: 2023 },
  { dev: "dev-04", company: "Northwind Analytics", from: 2020 },
  { dev: "dev-05", company: "Orbital Health", from: 2022 },
  { dev: "dev-06", company: "Vaultree Systems", from: 2018 },
  { dev: "dev-07", company: "Fluxbase", from: 2023 },
  { dev: "dev-08", company: "Vaultree Systems", from: 2016 },
  { dev: "dev-09", company: "Northwind Analytics", from: 2021 },
  { dev: "dev-10", company: "Fluxbase", from: 2021 },
  { dev: "dev-11", company: "Greenline Energy", from: 2020 },
  { dev: "dev-12", company: "Orbital Health", from: 2022 },
  { dev: "dev-13", company: "Vaultree Systems", from: 2022 },
  { dev: "dev-14", company: "Fluxbase", from: 2020 },
  { dev: "dev-15", company: "Greenline Energy", from: 2015 },
];

const developerConnections: Array<{ from: string; to: string; strength: number }> = [
  { from: "dev-01", to: "dev-03", strength: 8 },
  { from: "dev-01", to: "dev-04", strength: 6 },
  { from: "dev-02", to: "dev-07", strength: 9 },
  { from: "dev-02", to: "dev-14", strength: 7 },
  { from: "dev-03", to: "dev-08", strength: 5 },
  { from: "dev-04", to: "dev-05", strength: 7 },
  { from: "dev-04", to: "dev-12", strength: 6 },
  { from: "dev-05", to: "dev-15", strength: 4 },
  { from: "dev-06", to: "dev-11", strength: 8 },
  { from: "dev-06", to: "dev-15", strength: 9 },
  { from: "dev-07", to: "dev-14", strength: 6 },
  { from: "dev-08", to: "dev-13", strength: 5 },
  { from: "dev-09", to: "dev-02", strength: 4 },
  { from: "dev-10", to: "dev-03", strength: 7 },
  { from: "dev-11", to: "dev-15", strength: 8 },
  { from: "dev-12", to: "dev-05", strength: 6 },
  { from: "dev-13", to: "dev-01", strength: 5 },
  { from: "dev-14", to: "dev-10", strength: 6 },
];

// ---------------------------------------------------------------------------
// Seeding logic
// ---------------------------------------------------------------------------

async function run() {
  const session = driver.session();

  try {
    console.log("→ Clearing existing graph…");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("→ Creating constraints…");
    await session.run(
      "CREATE CONSTRAINT developer_id IF NOT EXISTS FOR (d:Developer) REQUIRE d.id IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT project_id IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT tech_name IF NOT EXISTS FOR (t:Technology) REQUIRE t.name IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT company_name IF NOT EXISTS FOR (c:Company) REQUIRE c.name IS UNIQUE"
    );

    console.log(`→ Inserting ${developers.length} developers…`);
    await session.run(
      `UNWIND $rows AS row
       CREATE (d:Developer {id: row.id, name: row.name, role: row.role, experience: row.experience, location: row.location})`,
      { rows: developers }
    );

    console.log(`→ Inserting ${skills.length} skills…`);
    await session.run(
      `UNWIND $rows AS row
       CREATE (s:Skill {name: row.name, category: row.category})`,
      { rows: skills }
    );

    console.log(`→ Inserting ${projects.length} projects…`);
    await session.run(
      `UNWIND $rows AS row
       CREATE (p:Project {id: row.id, name: row.name, description: row.description, difficulty: row.difficulty})`,
      { rows: projects }
    );

    console.log(`→ Inserting ${technologies.length} technologies…`);
    await session.run(
      `UNWIND $rows AS row
       CREATE (t:Technology {name: row.name, type: row.type})`,
      { rows: technologies }
    );

    console.log(`→ Inserting ${companies.length} companies…`);
    await session.run(
      `UNWIND $rows AS row
       CREATE (c:Company {name: row.name, industry: row.industry})`,
      { rows: companies }
    );

    console.log(`→ Creating ${developerSkills.length} KNOWS relationships…`);
    await session.run(
      `UNWIND $rows AS row
       MATCH (d:Developer {id: row.dev}), (s:Skill {name: row.skill})
       CREATE (d)-[:KNOWS {level: row.level}]->(s)`,
      { rows: developerSkills }
    );

    console.log(`→ Creating ${developerProjects.length} BUILT relationships…`);
    await session.run(
      `UNWIND $rows AS row
       MATCH (d:Developer {id: row.dev}), (p:Project {id: row.project})
       CREATE (d)-[:BUILT {year: row.year}]->(p)`,
      { rows: developerProjects }
    );

    console.log(`→ Creating ${projectTechnologies.length} USES relationships…`);
    await session.run(
      `UNWIND $rows AS row
       MATCH (p:Project {id: row.project}), (t:Technology {name: row.tech})
       CREATE (p)-[:USES]->(t)`,
      { rows: projectTechnologies }
    );

    console.log(`→ Creating ${developerCompanies.length} WORKED_WITH relationships…`);
    await session.run(
      `UNWIND $rows AS row
       MATCH (d:Developer {id: row.dev}), (c:Company {name: row.company})
       CREATE (d)-[:WORKED_WITH {from: row.from, to: row.to}]->(c)`,
      { rows: developerCompanies.map((r) => ({ ...r, to: r.to ?? null })) }
    );

    console.log(`→ Creating ${developerConnections.length} CONNECTED_TO relationships…`);
    await session.run(
      `UNWIND $rows AS row
       MATCH (a:Developer {id: row.from}), (b:Developer {id: row.to})
       CREATE (a)-[:CONNECTED_TO {strength: row.strength}]->(b)`,
      { rows: developerConnections }
    );

    const totalRelationships =
      developerSkills.length +
      developerProjects.length +
      projectTechnologies.length +
      developerCompanies.length +
      developerConnections.length;

    console.log("\n✅ Seed complete:");
    console.log(`   ${developers.length} Developers`);
    console.log(`   ${skills.length} Skills`);
    console.log(`   ${projects.length} Projects`);
    console.log(`   ${technologies.length} Technologies`);
    console.log(`   ${companies.length} Companies`);
    console.log(`   ${totalRelationships} relationships`);
    console.log(`   (used knowsLevels: ${knowsLevels.join(", ")})`);
  } finally {
    await session.close();
    await driver.close();
  }
}

run().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exitCode = 1;
});
