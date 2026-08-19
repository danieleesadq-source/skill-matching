import sys
import os
import random
import logging
from typing import List, Dict

# Ensure backend app directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.db import get_driver, close_driver

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("skill_match.seed")

# Sample Data Pools
UNIVERSITIES = [
    "Stanford University", "MIT", "UC Berkeley", "Carnegie Mellon University",
    "Harvard University", "Georgia Tech", "University of Washington",
    "ETH Zurich", "University of Oxford", "University of Toronto",
    "UCLA", "University of Michigan", "UT Austin", "Columbia University"
]

DEGREES = [
    "B.S. in Computer Science", "M.S. in Computer Science",
    "B.S. in Software Engineering", "M.S. in Data Science",
    "B.S. in Electrical Engineering & CS", "Ph.D. in Artificial Intelligence",
    "B.S. in Information Systems", "M.S. in Machine Learning"
]

LOCATIONS = [
    "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA",
    "Boston, MA", "Chicago, IL", "Denver, CO", "Toronto, ON", "London, UK", "Remote"
]

PROFICIENCIES = ["beginner", "intermediate", "advanced"]
STATUSES = ["applied", "interviewing", "hired", "rejected"]

SKILLS = [
    "Python", "FastAPI", "Neo4j", "React", "Cypher", "TypeScript", "JavaScript",
    "Docker", "Kubernetes", "PostgreSQL", "MongoDB", "Redis", "AWS", "GCP", "Azure",
    "GraphQL", "REST APIs", "Node.js", "Django", "Flask", "PyTorch", "TensorFlow",
    "Machine Learning", "Data Engineering", "CI/CD", "Git", "System Design",
    "Java", "Go", "C++", "Rust", "TailwindCSS", "Next.js", "Pandas", "Scikit-Learn"
]

COMPANIES = [
    {"id": "co_1", "name": "Apex AI", "industry": "Artificial Intelligence"},
    {"id": "co_2", "name": "GraphTech Labs", "industry": "Database Infrastructure"},
    {"id": "co_3", "name": "CloudScale Systems", "industry": "Cloud Computing"},
    {"id": "co_4", "name": "Apex Data", "industry": "Data Analytics"},
    {"id": "co_5", "name": "Nexus Software", "industry": "Enterprise SaaS"},
    {"id": "co_6", "name": "CyberShield", "industry": "Cybersecurity"},
    {"id": "co_7", "name": "FinPulse", "industry": "FinTech"},
    {"id": "co_8", "name": "HealthGrid", "industry": "HealthTech"},
    {"id": "co_9", "name": "QuantumBits", "industry": "Quantum Computing"},
    {"id": "co_10", "name": "OmniCommerce", "industry": "E-Commerce"},
    {"id": "co_11", "name": "StreamVision", "industry": "Media & Streaming"},
    {"id": "co_12", "name": "RoboDynamics", "industry": "Robotics"}
]

FIRST_NAMES = [
    "Alex", "Jordan", "Taylor", "Morgan", "Sam", "Chris", "Pat", "Riley", "Avery",
    "Cameron", "Dakota", "Reese", "Rowan", "Quinn", "Skyler", "Jesse", "Peyton",
    "Devon", "Casey", "Emerson", "Finley", "Hayden", "Kai", "Logan", "Parker"
]

LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
    "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson"
]

JOB_TITLES = [
    "Backend Engineer", "Full Stack Developer", "Graph Database Engineer",
    "Machine Learning Engineer", "Frontend Developer", "Data Scientist",
    "DevOps / Cloud Engineer", "Software Engineering Intern", "Senior AI Researcher",
    "Data Platform Engineer", "Systems Architect", "API Integration Specialist"
]


def generate_candidates(count: int = 120) -> List[Dict]:
    candidates = []
    for i in range(1, count + 1):
        name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
        candidates.append({
            "id": f"cand_{i}",
            "name": name,
            "university": random.choice(UNIVERSITIES),
            "degree": random.choice(DEGREES),
            "location": random.choice(LOCATIONS)
        })
    return candidates


def generate_jobs(count: int = 80) -> List[Dict]:
    jobs = []
    for i in range(1, count + 1):
        title = random.choice(JOB_TITLES)
        company = random.choice(COMPANIES)
        jobs.append({
            "id": f"job_{i}",
            "title": title,
            "description": f"We are looking for a talented {title} to join our team at {company['name']}. You will build high-impact graph-driven features.",
            "location": random.choice(LOCATIONS),
            "company_id": company["id"]
        })
    return jobs


def create_schema(session):
    logger.info("Creating constraints and indexes...")
    # Neo4j 5+ syntax for constraints
    constraints = [
        "CREATE CONSTRAINT cand_id IF NOT EXISTS FOR (c:Candidate) REQUIRE c.id IS UNIQUE",
        "CREATE CONSTRAINT job_id IF NOT EXISTS FOR (j:Job) REQUIRE j.id IS UNIQUE",
        "CREATE CONSTRAINT comp_id IF NOT EXISTS FOR (co:Company) REQUIRE co.id IS UNIQUE",
        "CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE"
    ]
    for c in constraints:
        try:
            session.run(c)
        except Exception as e:
            logger.warning(f"Constraint creation warning: {e}")


def seed_database():
    driver = get_driver()
    with driver.session() as session:
        logger.info("Clearing existing data...")
        session.run("MATCH (n) DETACH DELETE n")

        create_schema(session)

        # 1. Create Companies
        logger.info(f"Seeding {len(COMPANIES)} companies...")
        session.run("""
            UNWIND $companies AS co
            CREATE (c:Company {id: co.id, name: co.name, industry: co.industry})
        """, companies=COMPANIES)

        # 2. Create Skills
        logger.info(f"Seeding {len(SKILLS)} skills...")
        session.run("""
            UNWIND $skills AS skill_name
            CREATE (s:Skill {name: skill_name})
        """, skills=SKILLS)

        # 3. Create Candidates
        candidates = generate_candidates(120)
        logger.info(f"Seeding {len(candidates)} candidates...")
        session.run("""
            UNWIND $candidates AS cand
            CREATE (c:Candidate {
                id: cand.id,
                name: cand.name,
                university: cand.university,
                degree: cand.degree,
                location: cand.location
            })
        """, candidates=candidates)

        # 4. Create Jobs & POSTED_BY relationships
        jobs = generate_jobs(80)
        logger.info(f"Seeding {len(jobs)} jobs and POSTED_BY relationships...")
        session.run("""
            UNWIND $jobs AS j
            MATCH (co:Company {id: j.company_id})
            CREATE (job:Job {
                id: j.id,
                title: j.title,
                description: j.description,
                location: j.location
            })
            CREATE (job)-[:POSTED_BY]->(co)
        """, jobs=jobs)

        # 5. Connect Candidate HAS_SKILL relationships
        logger.info("Creating Candidate HAS_SKILL relationships...")
        has_skill_records = []
        for cand in candidates:
            # Assign 3 to 8 skills per candidate
            cand_skills = random.sample(SKILLS, k=random.randint(3, 8))
            for skill in cand_skills:
                has_skill_records.append({
                    "candidate_id": cand["id"],
                    "skill_name": skill,
                    "proficiency": random.choice(PROFICIENCIES),
                    "years_experience": random.randint(1, 8)
                })

        session.run("""
            UNWIND $records AS r
            MATCH (c:Candidate {id: r.candidate_id})
            MATCH (s:Skill {name: r.skill_name})
            CREATE (c)-[:HAS_SKILL {
                proficiency: r.proficiency,
                years_experience: r.years_experience
            }]->(s)
        """, records=has_skill_records)

        # 6. Connect Job REQUIRES_SKILL relationships
        logger.info("Creating Job REQUIRES_SKILL relationships...")
        requires_skill_records = []
        for j in jobs:
            # Assign 2 to 5 required skills per job
            job_skills = random.sample(SKILLS, k=random.randint(2, 5))
            for skill in job_skills:
                requires_skill_records.append({
                    "job_id": j["id"],
                    "skill_name": skill,
                    "min_proficiency": random.choice(PROFICIENCIES)
                })

        session.run("""
            UNWIND $records AS r
            MATCH (j:Job {id: r.job_id})
            MATCH (s:Skill {name: r.skill_name})
            CREATE (j)-[:REQUIRES_SKILL {
                min_proficiency: r.min_proficiency
            }]->(s)
        """, records=requires_skill_records)

        # 7. Create APPLIED_TO relationships
        logger.info("Creating Candidate APPLIED_TO Job relationships...")
        applied_records = []
        for cand in candidates:
            # Candidate applies to 0 to 3 random jobs
            applied_jobs = random.sample(jobs, k=random.randint(0, 3))
            for j in applied_jobs:
                applied_records.append({
                    "candidate_id": cand["id"],
                    "job_id": j["id"],
                    "applied_date": f"2026-0${random.randint(1, 7):02d}-${random.randint(1, 28):02d}",
                    "status": random.choice(STATUSES)
                })

        session.run("""
            UNWIND $records AS r
            MATCH (c:Candidate {id: r.candidate_id})
            MATCH (j:Job {id: r.job_id})
            CREATE (c)-[:APPLIED_TO {
                applied_date: r.applied_date,
                status: r.status
            }]->(j)
        """, records=applied_records)

        logger.info("Database seeding completed successfully!")


if __name__ == "__main__":
    try:
        seed_database()
    except Exception as e:
        logger.error(f"Seeding failed: {e}")
    finally:
        close_driver()
