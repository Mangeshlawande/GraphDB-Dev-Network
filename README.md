# CognoDB Developer Network

A **Developer Knowledge Graph** application built for the WEXA AI CognoDB assignment. It models developers, skills, projects, technologies, and companies as a graph, and demonstrates multi-hop **traversal** — not just CRUD — using openCypher over Bolt against CognoDB Cloud.

---

## 1. Project Overview

Most "developer directory" apps are relational tables in a trench coat. This one isn't. A developer isn't just a row with a `skills` JSON column — they're a node connected to the skills they know, the projects they built, the technologies those projects use, the companies they worked at, and the other developers they're connected to.

The app lets a recruiter or engineering lead:

- Browse and search developers
- See a developer's full graph neighborhood on one page
- Discover which **technologies** a developer has effectively worked with, even though that relationship is never stored directly — it's derived by walking `Developer → BUILT → Project → USES → Technology`
- Get **recommended collaborators**, computed by counting shared `KNOWS` edges between developers
- Explore a developer's **connection network** up to 3 hops out

## 2. Why a Graph Database?

Three of this app's core questions are naturally graph questions and are awkward in SQL:

| Question | Why it's graph-shaped |
|---|---|
| "What technologies has this developer effectively used?" | Requires a 2-hop join (`Developer → Project → Technology`) with no direct edge. In SQL this is a multi-table join with dedup logic; in Cypher it's one `MATCH` clause. |
| "Who should this developer collaborate with?" | Requires finding other nodes that share the most `KNOWS` neighbors — a similarity-by-shared-neighbor query, naturally expressed as a pattern match. |
| "Who's in this developer's extended network?" | Requires variable-length traversal (1 to 3 hops) over a `CONNECTED_TO` relationship — expressed in one line with `*1..3` in Cypher, vs. recursive CTEs in SQL. |

A graph database stores the relationships as first-class citizens, so these queries stay fast and readable as the graph grows, instead of degrading into ever-larger join chains.

## 3. Architecture

```
Browser
  │
  ▼
Next.js 16 App Router (React 19, client components)
  │  fetch() to same-origin API routes
  ▼
Route Handlers (app/api/**/route.ts)
  │  call into lib/queries.ts
  ▼
lib/queries.ts  — parameterized Cypher, one function per use case
  │  uses lib/cognodb.ts (driver + session lifecycle)
  ▼
CognoDB Cloud (openCypher over Bolt, via the official neo4j-driver)
```

- **UI layer**: client components fetch from local API routes and render loading/empty/error states explicitly — no silent failures.
- **API layer**: thin Next.js route handlers. They validate input, call the query layer, and map errors to HTTP status codes (`400`, `404`, `503`).
- **Data access layer** (`lib/queries.ts`): the only place Cypher lives. Every query is parameterized; nothing interpolates user input into a query string.
- **Driver layer** (`lib/cognodb.ts`): a single process-wide driver instance with a `withSession()` helper that guarantees sessions are closed via `try/finally`, even on error.

## 4. Data Model Diagram

```mermaid
graph LR
  D[Developer] -->|KNOWS| S[Skill]
  D -->|BUILT| P[Project]
  P -->|USES| T[Technology]
  D -->|WORKED_WITH| C[Company]
  D -->|CONNECTED_TO| D2[Developer]
```

Node properties:

```cypher
(:Developer {id, name, role, experience, location})
(:Skill {name, category})
(:Project {id, name, description, difficulty})
(:Technology {name, type})
(:Company {name, industry})
```

Relationship properties:

```cypher
(Developer)-[:KNOWS {level}]->(Skill)
(Developer)-[:BUILT {year}]->(Project)
(Project)-[:USES]->(Technology)
(Developer)-[:WORKED_WITH {from, to}]->(Company)
(Developer)-[:CONNECTED_TO {strength}]->(Developer)
```

## 5. CognoDB Setup

1. Provision a CognoDB Cloud instance that speaks the Bolt protocol (openCypher).
2. Note your connection URI (e.g. `bolt://<host>:7687` or `neo4j+s://<host>` if TLS is offered), username, and password.
3. Make sure the instance allows connections from wherever you'll run `npm run seed` and, later, your deployed app.

## 6. Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env.local
```

```bash
COGNODB_URI=bolt://<your-cognodb-instance-host>:7687
COGNODB_USERNAME=<your-username>
COGNODB_PASSWORD=<your-password>
```

`.env.local` is git-ignored. These variables are read server-side only (`lib/cognodb.ts`, `scripts/seed.ts`) — none are prefixed `NEXT_PUBLIC_`, so credentials never reach the browser bundle.

## 7. Install & Run

Requires Node.js 20.9+ (Next.js 16 / React 19 baseline).

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 8. Seed Data

Before seeding — which clears any existing graph data — verify your credentials actually connect:

```bash
npm run test:connection
```

This checks the three env vars are set, confirms the required packages are installed, calls `driver.verifyConnectivity()`, and reports the current node count. Fix anything it flags before continuing.

Once that passes, populate CognoDB with the sample knowledge graph (15 developers, 25 skills, 10 projects, 15 technologies, 5 companies, 100+ relationships):

```bash
npm run seed
```

This clears any existing graph data (`MATCH (n) DETACH DELETE n`), creates uniqueness constraints, inserts all nodes, then creates all relationships, and prints a summary on completion.

## 9. Main Cypher Queries

All queries live in `lib/queries.ts` and are parameterized.

**List developers**
```cypher
MATCH (d:Developer)
RETURN d
ORDER BY d.name
```

**Developer details**
```cypher
MATCH (d:Developer {id: $id})
OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill)
OPTIONAL MATCH (d)-[:BUILT]->(p:Project)
RETURN d, collect(DISTINCT s) AS skills, collect(DISTINCT p) AS projects
```

**Multi-hop traversal (mandatory 2-hop query)**
```cypher
MATCH (d:Developer {id: $id})-[:BUILT]->(:Project)-[:USES]->(t:Technology)
RETURN DISTINCT t.name AS technology
```

**Recommendation query (shared-skill similarity)**
```cypher
MATCH (d:Developer {id: $id})-[:KNOWS]->(s:Skill)<-[:KNOWS]-(other:Developer)
WHERE d <> other
RETURN other.name AS developer, count(s) AS sharedSkills
ORDER BY sharedSkills DESC
LIMIT 5
```

**Connection network (variable-length traversal)**
```cypher
MATCH path = (d:Developer {id: $id})-[:CONNECTED_TO*1..3]-(network)
RETURN path
LIMIT 20
```

## 10. API Endpoints

| Route | Method | Purpose |
|---|---|---|
| `/api/stats` | GET | Dashboard statistics (counts of each node/relationship type) |
| `/api/developers` | GET | List all developers; `?q=` filters by name/role/location |
| `/api/developer/[id]` | GET | Full graph detail for one developer, including the 2-hop technology traversal |
| `/api/recommendations?id=` | GET | Top 5 developers with the most shared skills |

Every route uses `NextResponse.json()`, wraps its work in `try/catch`, returns typed responses, maps not-found to `404` and connection failures to `503`, and never leaks a raw driver stack trace to the client.

## 11. Screenshots

Add screenshots to `public/screenshots/` (e.g. `home.png`, `developer-detail.png`) after running the app locally, then reference them here:

```md
![Home dashboard](public/screenshots/home.png)
![Developer detail](public/screenshots/developer-detail.png)
```

## 12. Deployment to Vercel

```bash
npm run build
```

Then:

1. Push this repository to GitHub.
2. Import it into Vercel.
3. In **Project Settings → Environment Variables**, add:
   - `COGNODB_URI`
   - `COGNODB_USERNAME`
   - `COGNODB_PASSWORD`
4. Deploy. Vercel will run `npm run build` and serve the app; API routes run as serverless functions and open short-lived driver sessions per request.

## 13. Demo Video Instructions

A short walkthrough should show, in order:

1. The home dashboard loading live stats from CognoDB.
2. Searching for a developer by name or role.
3. Opening a developer's detail page — point out that the **Technologies** section is derived from a 2-hop traversal, not a direct relationship.
4. The **Recommended collaborators** section, explaining it's computed from shared `KNOWS` edges.
5. Clicking into a recommended or connected developer to show the graph is genuinely explorable, not just a fixed page.

## 14. Future Improvements

- Visual graph canvas (force-directed layout) instead of list-based relationship views
- Full-text search index in CognoDB instead of `CONTAINS` filtering
- Pagination for large developer sets
- Write endpoints (add developer, add skill, connect developers) with input validation
- Auth so recruiters and developers see different views
