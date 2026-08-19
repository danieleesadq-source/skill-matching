from typing import Optional, List
import uuid
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from app.db import run_query

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


class JobSkillInput(BaseModel):
    name: str = Field(..., min_length=1, description="Required skill name")
    min_proficiency: str = Field(..., description="Min proficiency level: beginner, intermediate, or advanced")

    @field_validator("name")
    def validate_name(cls, v):
        if not v or not v.strip():
            raise ValueError("Skill name cannot be empty.")
        return v.strip()

    @field_validator("min_proficiency")
    def validate_min_proficiency(cls, v):
        allowed = {"beginner", "intermediate", "advanced"}
        val = v.strip().lower()
        if val not in allowed:
            raise ValueError(f"Min proficiency must be one of: {', '.join(allowed)}")
        return val


class JobCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, description="Job title")
    description: str = Field(..., min_length=1, description="Job description")
    location: str = Field(..., min_length=1, description="Job location")
    company_name: str = Field(..., min_length=1, description="Company name")
    required_skills: List[JobSkillInput] = Field(..., min_items=1, description="Non-empty list of required skills")

    @field_validator("title", "description", "location", "company_name")
    def validate_non_empty_strings(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty or blank whitespace.")
        return v.strip()


@router.get("", summary="List or search jobs")
async def list_jobs(
    q: Optional[str] = Query(None, description="Search by job title, ID, description, or location"),
    location: Optional[str] = Query(None, description="Filter by exact location"),
    limit: int = Query(50, ge=1, le=200)
):
    """
    Get a list of jobs with company details and required skills.
    """
    cypher = "MATCH (j:Job)-[:POSTED_BY]->(co:Company)"
    where_clauses = []
    params = {"limit": limit}

    if q:
        where_clauses.append("(toLower(j.id) CONTAINS toLower($q) OR toLower(j.title) CONTAINS toLower($q) OR toLower(j.description) CONTAINS toLower($q) OR toLower(co.name) CONTAINS toLower($q))")
        params["q"] = q

    if location:
        where_clauses.append("toLower(j.location) = toLower($location)")
        params["location"] = location

    if where_clauses:
        cypher += " WHERE " + " AND ".join(where_clauses)

    cypher += """
    OPTIONAL MATCH (j)-[rs:REQUIRES_SKILL]->(s:Skill)
    WITH j, co, collect({
        name: s.name,
        min_proficiency: rs.min_proficiency
    }) AS required_skills
    RETURN j.id AS id, j.title AS title, j.description AS description, j.location AS location,
           co.id AS company_id, co.name AS company_name, co.industry AS company_industry,
           required_skills
    ORDER BY j.title ASC
    LIMIT $limit
    """

    records = run_query(cypher, params)
    for r in records:
        r["required_skills"] = [sk for sk in r["required_skills"] if sk.get("name") is not None]

    return {"jobs": records, "count": len(records)}


@router.post("", summary="Post a new job opening", status_code=status.HTTP_201_CREATED)
async def create_job(payload: JobCreateRequest):
    """
    Post a new job, MERGE company by name, create POSTED_BY relationship, MERGE skill nodes by name, and create REQUIRES_SKILL relationships.
    Wrapped in atomic transaction, validation error returns 422.
    """
    job_id = f"job_{uuid.uuid4().hex[:8]}"
    company_id = f"co_{uuid.uuid4().hex[:8]}"

    skills_data = [
        {
            "name": sk.name,
            "min_proficiency": sk.min_proficiency
        }
        for sk in payload.required_skills
    ]

    cypher = """
    MERGE (co:Company {name: $company_name})
    ON CREATE SET co.id = $company_id, co.industry = 'Technology'
    CREATE (j:Job {
        id: $id,
        title: $title,
        description: $description,
        location: $location
    })
    CREATE (j)-[:POSTED_BY]->(co)
    WITH j, co
    UNWIND $required_skills AS sk
    MERGE (s:Skill {name: sk.name})
    CREATE (j)-[:REQUIRES_SKILL {
        min_proficiency: sk.min_proficiency
    }]->(s)
    RETURN j.id AS id, co.id AS company_id
    """

    params = {
        "id": job_id,
        "company_id": company_id,
        "company_name": payload.company_name,
        "title": payload.title,
        "description": payload.description,
        "location": payload.location,
        "required_skills": skills_data
    }

    try:
        res = run_query(cypher, params)
        if not res:
            raise HTTPException(status_code=500, detail="Failed to create job node in graph database.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database transaction error: {str(e)}")

    return {
        "id": job_id,
        "title": payload.title,
        "description": payload.description,
        "location": payload.location,
        "company_name": payload.company_name,
        "required_skills": [
            {
                "name": sk.name,
                "min_proficiency": sk.min_proficiency
            }
            for sk in payload.required_skills
        ]
    }


@router.get("/{job_id}", summary="Get job details by ID")
async def get_job(job_id: str):
    """
    Fetch a single job's details, company info, and required skills.
    """
    cypher = """
    MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(co:Company)
    OPTIONAL MATCH (j)-[rs:REQUIRES_SKILL]->(s:Skill)
    RETURN j.id AS id, j.title AS title, j.description AS description, j.location AS location,
           co.id AS company_id, co.name AS company_name, co.industry AS company_industry,
           collect(DISTINCT {
               name: s.name,
               min_proficiency: rs.min_proficiency
           }) AS required_skills
    """

    records = run_query(cypher, {"jobId": job_id})
    if not records or not records[0].get("id"):
        raise HTTPException(status_code=404, detail=f"Job with ID '{job_id}' not found.")

    job = records[0]
    job["required_skills"] = [sk for sk in job["required_skills"] if sk.get("name") is not None]
    return job

