# 🚀 Project Brief: Skill-Match (Graph Database Matching Engine)

> **Application Name**: Skill-Match  
> **Tech Stack**: Python (FastAPI), React 18 (Vite), CognoDB Cloud (Neo4j Bolt Protocol), openCypher  

---

## 📌 1. Executive Summary

**Skill-Match** is a graph-database-powered web application designed to connect candidate skills with target job/internship opportunities and assist recruiters in finding top matching candidates based on skill proficiency and location. 

Instead of traditional relational database joins, **Skill-Match** utilizes a high-performance graph database architecture deployed on **CognoDB Cloud**. Matching is modeled as a direct multi-hop graph traversal across Candidate, Skill, Job, and Company nodes, executing parameterized **openCypher** queries with minimal latency.

---

## 🎯 2. Why a Graph Database?

| Requirement | Relational SQL Approach | CognoDB Graph Approach |
| :--- | :--- | :--- |
| **Multi-Entity Skill Overlap** | Requires 5+ `JOIN` operations across `candidates`, `candidate_skills`, `skills`, `job_skills`, `jobs`, and `companies`. | Single multi-hop Cypher traversal: `(c)-[:HAS_SKILL]->(s)<-[:REQUIRES_SKILL]-(j)` |
| **Aggregation & Ranking** | Heavy `GROUP BY`, `COUNT()`, and subquery computation per candidate-job pair. | Fast native pattern matching sorted by graph overlap degree (`ORDER BY sharedSkills DESC`). |
| **Extensibility** | Schema alterations required to add network connections (e.g. mutual alumni/colleagues). | Schema-free graph path extension without restructuring database tables. |

---

## 🏗️ 3. Architecture & Tech Stack

```
   ┌──────────────────────┐         ┌──────────────────────┐         ┌──────────────────────┐
   │   React 18 (Vite)    │  HTTP   │   FastAPI Backend    │  Bolt   │    CognoDB Cloud     │
   │  Glassmorphism UI    │ ──────> │  Python 3.10+ REST   │ ──────> │  Neo4j Bolt Driver   │
   │  (Port 5173 / Vite)  │  JSON   │  (Port 8000 / Uvicorn)│ Cypher  │  (openCypher Engine) │
   └──────────────────────┘         └──────────────────────┘         └──────────────────────┘
```

* **Frontend**: React 18, Vite, Custom CSS Design System (Glassmorphism Dark Theme `#0B0F19`), Lucide Icons.
* **Backend**: FastAPI, Uvicorn, Official `neo4j` Python Driver, `python-dotenv`.
* **Database**: CognoDB Cloud (Free c0 tier), Bolt Protocol (`bolt+s://`), openCypher engine.
* **Seed Engine**: Synthetic data generator creating 120+ Candidates, 80+ Jobs, 12 Companies, and 35 Skills.

---

## 📊 4. Graph Data Model

### Node Labels
1. `Candidate` (`id`, `name`, `university`, `degree`, `location`)
2. `Skill` (`name`)
3. `Job` (`id`, `title`, `description`, `location`)
4. `Company` (`id`, `name`, `industry`)

### Edge Relationships
* `(Candidate)-[:HAS_SKILL {proficiency, years_experience}]->(Skill)`
* `(Job)-[:REQUIRES_SKILL {min_proficiency}]->(Skill)`
* `(Job)-[:POSTED_BY]->(Company)`
* `(Candidate)-[:APPLIED_TO {applied_date, status}]->(Job)`

---

## ⚡ 5. Core Cypher Queries

### Query 1: Multi-Hop Traversal (2+ Hops)
* **Goal**: Find target companies whose job openings match a candidate's skills, and identify connecting skill nodes.
```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES_SKILL]-(j:Job)-[:POSTED_BY]->(co:Company)
RETURN co.name AS company, j.title AS job, collect(s.name) AS matchedSkills
```

### Query 2: Ranked Skill-Overlap Matching
* **Goal**: Rank jobs for a candidate based on count of shared skills.
```cypher
MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)<-[rs:REQUIRES_SKILL]-(j:Job)
WITH j, count(s) AS sharedSkills
RETURN j.title AS job, sharedSkills
ORDER BY sharedSkills DESC
LIMIT 10
```

### Query 3: Location + Proficiency Filtered Match
* **Goal**: Find local candidates for a job listing with non-beginner skill proficiency (`proficiency != 'beginner'`).
```cypher
MATCH (j:Job {id: $jobId})-[:REQUIRES_SKILL]->(s:Skill)<-[hs:HAS_SKILL]-(c:Candidate)
WHERE c.location = j.location AND hs.proficiency <> 'beginner'
WITH c, count(s) AS sharedSkills
RETURN c.name AS candidate, sharedSkills
ORDER BY sharedSkills DESC
LIMIT 10
```

---

## 🖥️ 6. Key Application Features

1. **Candidate Job Matching Portal**:
   - Instant search across candidate roster.
   - Profile view showing university, degree, location, and full skill set.
   - Ranked job listings displaying overlap scores, matching skills, and company details.

2. **Company Multi-Hop Traversal Discovery**:
   - Interactive flow visualization (`Candidate -> Skill -> Job -> Company`).
   - Discovers unreachable opportunities in traditional search engines.

3. **Recruiter Talent Portal**:
   - Select job openings to inspect skill thresholds.
   - Identifies candidate matches near job location filtered by experience.

4. **Live System Health Monitor**:
   - Top navigation status badge displaying real-time CognoDB connectivity & database URI.

---

## 🚀 7. Setup & Execution

### 1. Database Seeding
```bash
source venv/bin/activate
python seed.py
```

### 2. Backend Server
```bash
source venv/bin/activate
cd backend
python run.py
```


### 3. Frontend Dev Server
```bash
PATH=/home/dev/.node18/bin:$PATH npm --prefix frontend run dev
```

---

## ✅ 8. Feature & System Checklist

- [x] Full source code (FastAPI backend + React frontend).
- [x] Parameterized Cypher queries for all 3 core matching engines.
- [x] Database seed script (120 candidates, 80 jobs, 12 companies, 35 skills).
- [x] Configured `.env` and placeholder `.env.example`.
- [x] Graceful error handling & health connectivity endpoint (`/api/health`).
- [x] Modern, high-end React UI handling loading, empty, and error states.
