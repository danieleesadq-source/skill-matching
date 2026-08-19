# Skill-Match — Graph-Based Job & Internship Matching

Skill-Match connects candidates to job/internship opportunities — and recruiters to candidates — based on actual overlapping skills, using a graph database instead of a traditional relational schema.

---

## Why a graph database?

Matching candidates to jobs by skill overlap is fundamentally a relationship problem, not a row-lookup problem. A candidate has many skills; a job requires many skills; the "match" is the overlap between those two sets, and a good match also depends on how those skills connect through other jobs and companies.

In a relational database, answering "which jobs share 2+ skills with this candidate, ranked by overlap" requires joining a candidate-skills table to a job-skills table, grouping, and counting — and it gets progressively more expensive and harder to read as you add more hops (e.g. "which companies could I reach through my skills" requires yet another join).

In CognoDB, the same question is a short, natural traversal that mirrors the real shape of the data:

```
(Candidate)-[:HAS_SKILL]->(Skill)<-[:REQUIRES_SKILL]-(Job)-[:POSTED_BY]->(Company)
```

This is readable, performant, and trivially extensible — adding a new relationship type (e.g. `APPLIED_TO`) doesn't require restructuring anything, unlike adding a new join path in a relational schema.

---

## Data model

### Nodes

| Label | Key properties |
| :--- | :--- |
| `Candidate` | `id`, `name`, `university`, `degree`, `location` |
| `Skill` | `name` |
| `Job` | `id`, `title`, `description`, `location` |
| `Company` | `id`, `name`, `industry` |

### Relationships

| Relationship | Direction | Properties |
| :--- | :--- | :--- |
| `HAS_SKILL` | `(Candidate) → (Skill)` | `proficiency`, `years_experience` |
| `REQUIRES_SKILL` | `(Job) → (Skill)` | `min_proficiency` |
| `POSTED_BY` | `(Job) → (Company)` | — |
| `APPLIED_TO` | `(Candidate) → (Job)` | `applied_date`, `status` |

### Diagram

```
(Candidate)-[:HAS_SKILL {proficiency, years_experience}]->(Skill)
(Job)-[:REQUIRES_SKILL {min_proficiency}]->(Skill)
(Job)-[:POSTED_BY]->(Company)
(Candidate)-[:APPLIED_TO {applied_date, status}]->(Job)
```

Uniqueness constraints and indexes are applied on `Candidate(id)`, `Job(id)`, `Company(id)`, and `Skill(name)`.

---

## Features

The app features a clean role-selection landing screen on first load asking: *"Are you a Candidate or a Recruiter?"*, providing two role-tailored navigation paths (plus a persistent **"Switch Role"** button in the top navigation bar):

### Candidate view
* **Candidate Job Finder** — search/select a candidate, see their jobs ranked by shared skill count, with matched skills listed per job
* **Company Discovery** — multi-hop traversal from a candidate through shared skills to the companies whose jobs match them
* **Register as Candidate** — a candidate can add their own profile and skills, and immediately appear in matching results

### Recruiter view
* **Recruiter Portal** — select a job, see candidates near its location with non-beginner proficiency in the required skills
* **Post a Job** — a recruiter can post a new job opening (creating or reusing a company node) and immediately see matching candidates

Both views share a **Graph Architecture** overview showing dataset stats and the underlying Cypher queries.

Both the Candidate Job Finder and Recruiter Portal also offer a **Graph View** toggle alongside the default list view — the same ranked matches rendered as an interactive, draggable node graph (`Candidate/Job → Skill → Job/Candidate`), with edges labeled by their actual relationship type (`HAS_SKILL` / `REQUIRES_SKILL`) and node size/edge weight reflecting shared-skill count.

---

## Screenshots

**Role-selection landing screen** — the app opens here, asking whether you're a Candidate or a Recruiter, and routes you into a role-tailored navigation path.

![Role selection landing screen](docs/screenshots/landing.png)

**Candidate Job Finder — List View** — pick a candidate and see their jobs ranked by shared-skill overlap (Query 2), with the matched skills called out on each listing.

![Candidate Job Finder, list view](docs/screenshots/candidate-list-view.png)

**Candidate Job Finder — Graph View** — the same ranked matches as an interactive graph: the candidate in the center, connecting skill nodes, and matched jobs radiating outward. Nodes are draggable, the canvas supports pan/zoom, and clicking a node shows its details.

![Candidate Job Finder, graph view](docs/screenshots/candidate-graph-view.png)

**Company Discovery** — the multi-hop traversal view (Query 1): starting from a candidate, it walks `Candidate → Skill → Job → Company` to surface companies reachable through shared skills, showing the connecting skills for each one.

![Company Discovery, multi-hop traversal](docs/screenshots/company-discovery.png)

**Graph Architecture** — a technical overview shared by both roles: live CognoDB connection info, dataset stats (candidate/job/company/skill node counts), and the three parameterized Cypher queries powering the app.

![Graph Architecture overview](docs/screenshots/graph-architecture.png)

**Recruiter Portal — List View** — pick a job opening and see nearby candidates with non-beginner proficiency in the required skills (Query 3), ranked by overlap.

![Recruiter Portal, list view](docs/screenshots/recruiter-list-view.png)

**Recruiter Portal — Graph View** — the mirror image of the candidate graph: the job in the center, connected through shared skills to matching candidates.

![Recruiter Portal, graph view](docs/screenshots/recruiter-graph-view.png)

**Register New Candidate** — candidates can add their own profile and a dynamic list of skills (with proficiency and years of experience) directly from the UI, creating a `Candidate` node and `HAS_SKILL` edges in CognoDB.

![Register New Candidate modal](docs/screenshots/register-candidate-modal.png)

**Post New Job Opening** — recruiters can post a job with its required skills and minimum proficiency thresholds, creating `Job`, `Company` (or reusing an existing one), and `REQUIRES_SKILL` edges.

![Post New Job Opening modal](docs/screenshots/post-job-modal.png)

---

## Core queries

### 1. Multi-hop traversal (2+ hops) — companies reachable through shared skills:

```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)
<-[:REQUIRES_SKILL]-(j:Job)-[:POSTED_BY]->(co:Company)
RETURN co.name AS company, j.title AS job, collect(s.name) AS matchedSkills
```

### 2. Ranked skill-overlap matching — jobs ranked by shared skills for a candidate:

```cypher
MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)
<-[rs:REQUIRES_SKILL]-(j:Job)
WITH j, count(s) AS sharedSkills
RETURN j.title AS job, sharedSkills
ORDER BY sharedSkills DESC
LIMIT 10
```

This is the query a relational schema handles awkwardly — it needs a multi-table join plus a `GROUP BY` / `COUNT`, and the query grows more complex with every additional relationship type considered. Here it's a direct pattern match.

### 3. Location + proficiency filtered matching — best-fit candidates for a job:

```cypher
MATCH (j:Job {id: $jobId})-[:REQUIRES_SKILL]->(s:Skill)
<-[hs:HAS_SKILL]-(c:Candidate)
WHERE c.location = j.location AND hs.proficiency <> 'beginner'
WITH c, count(s) AS sharedSkills
RETURN c.name AS candidate, sharedSkills
ORDER BY sharedSkills DESC
LIMIT 10
```

All queries are parameterized via the official `neo4j` Python driver — no string-concatenated Cypher anywhere in the codebase.

---

## Tech stack

* **Database**: CognoDB Cloud (free tier), Bolt protocol (`bolt+s://`), openCypher
* **Backend**: Python, FastAPI, official `neo4j` driver, `python-dotenv`
* **Frontend**: React (Vite)
* **Build assistance**: Antigravity (AI coding agent)

---

## Setup & run instructions

### 1. Create a CognoDB instance
1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free tier, no card required)
2. Create a free (c0) instance and pick a region
3. Copy the connection URI (`bolt+s://...`) and password

### 2. Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # fill in your real CognoDB credentials
python run.py               # or: uvicorn app.main:app --reload --port 8000
```
Verify at `http://localhost:8000/api/health` — should return `{"status":"ok", ...}`.

### 3. Seed the database
```bash
# Run from root directory with virtualenv active:
python seed.py
# Or from backend directory:
python seed.py
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```
Visit `http://localhost:5173`.

---

## Deployment

The backend and frontend deploy as two separate services, **both on Render**, connected to this GitHub repo. CognoDB Cloud is already hosted, so nothing changes there.

### Backend → Render (Web Service)

Create a new **Web Service** on Render (dashboard → *New* → *Web Service*) connected to this repo:

| Setting | Value |
| :--- | :--- |
| Root Directory | `backend` |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

Render injects `$PORT` itself — don't set it manually. Add your real CognoDB credentials as environment variables on the service (dashboard → *Environment*):
```
NEO4J_URI=bolt+s://your-instance.databases.cognodb.com
NEO4J_USER=your-username
NEO4J_PASSWORD=your-password
```

Once deployed, verify `https://<your-backend>.onrender.com/api/health` returns `{"status":"ok", ...}`.

### Frontend → Render (Static Site)

Create a new **Static Site** on Render (dashboard → *New* → *Static Site*) connected to the same repo:

| Setting | Value |
| :--- | :--- |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Point it at your live backend by setting one environment variable on the static site (dashboard → *Environment*):
```
VITE_API_BASE_URL=https://<your-backend>.onrender.com/api
```

The backend's CORS config already allows all origins (`app/main.py`), so the deployed frontend can call it without further changes — tighten `origins` there if you want to lock it down to your specific Render domain later.

---

## API endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend + DB connectivity check |
| `GET` | `/api/candidates` | List/search candidates |
| `GET` | `/api/candidates/{id}` | Single candidate profile |
| `POST` | `/api/candidates` | Register a new candidate |
| `GET` | `/api/jobs` | List/search jobs |
| `GET` | `/api/jobs/{id}` | Single job details |
| `POST` | `/api/jobs` | Post a new job |
| `GET` | `/api/matches/candidate/{id}/jobs` | Query 2 — ranked job matches |
| `GET` | `/api/matches/candidate/{id}/companies` | Query 1 — multi-hop company traversal |
| `GET` | `/api/matches/job/{id}/candidates` | Query 3 — filtered candidate matches |

---

## Notes

* All connection credentials are read from environment variables and are never committed (`.env` is gitignored; `.env.example` provides the variable names only).
* The backend returns a structured `503` if CognoDB is unreachable rather than crashing, and the frontend surfaces this as a clear error state.
