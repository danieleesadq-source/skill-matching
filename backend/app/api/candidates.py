from typing import Optional, List
import uuid
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from app.db import run_query

router = APIRouter(prefix="/api/candidates", tags=["Candidates"])


class CandidateSkillInput(BaseModel):
    name: str = Field(..., min_length=1, description="Skill name")
    proficiency: str = Field(..., description="Proficiency level: beginner, intermediate, or advanced")
    years_experience: float = Field(0.0, ge=0, description="Years of experience")

    @field_validator("name")
    def validate_name(cls, v):
        if not v or not v.strip():
            raise ValueError("Skill name cannot be empty.")
        return v.strip()

    @field_validator("proficiency")
    def validate_proficiency(cls, v):
        allowed = {"beginner", "intermediate", "advanced"}
        val = v.strip().lower()
        if val not in allowed:
            raise ValueError(f"Proficiency must be one of: {', '.join(allowed)}")
        return val


class CandidateCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, description="Candidate full name")
    university: str = Field(..., min_length=1, description="University name")
    degree: str = Field(..., min_length=1, description="Degree title")
    location: str = Field(..., min_length=1, description="Location (City, State/Country)")
    skills: List[CandidateSkillInput] = Field(..., min_items=1, description="Non-empty list of candidate skills")

    @field_validator("name", "university", "degree", "location")
    def validate_non_empty_strings(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty or blank whitespace.")
        return v.strip()


@router.get("", summary="List or search candidates")
async def list_candidates(
    q: Optional[str] = Query(None, description="Search by candidate name, ID, or university"),
    skill: Optional[str] = Query(None, description="Filter candidates by specific skill name"),
    limit: int = Query(50, ge=1, le=200)
):
    """
    Get a list of candidates, with optional name/ID/university search and skill filtering.
    """
    cypher = "MATCH (c:Candidate)"
    where_clauses = []
    params = {"limit": limit}

    if q:
        where_clauses.append("(toLower(c.id) CONTAINS toLower($q) OR toLower(c.name) CONTAINS toLower($q) OR toLower(c.university) CONTAINS toLower($q))")
        params["q"] = q

    if where_clauses:
        cypher += " WHERE " + " AND ".join(where_clauses)

    cypher += "\n    OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)"

    if skill:
        cypher += " WHERE toLower(s.name) = toLower($skill)"
        params["skill"] = skill

    cypher += """
    WITH c, collect({
        skill: s.name,
        proficiency: hs.proficiency,
        years_experience: hs.years_experience
    }) AS skills
    RETURN c.id AS id, c.name AS name, c.university AS university, c.degree AS degree, c.location AS location, skills
    ORDER BY c.name ASC
    LIMIT $limit
    """

    records = run_query(cypher, params)
    return {"candidates": records, "count": len(records)}


@router.post("", summary="Register a new candidate", status_code=status.HTTP_201_CREATED)
async def create_candidate(payload: CandidateCreateRequest):
    """
    Register a new candidate, MERGE skill nodes by name, and create HAS_SKILL relationships.
    Wrapped in atomic transaction, validation error returns 422.
    """
    candidate_id = f"cand_{uuid.uuid4().hex[:8]}"

    skills_data = [
        {
            "name": sk.name,
            "proficiency": sk.proficiency,
            "years_experience": sk.years_experience
        }
        for sk in payload.skills
    ]

    cypher = """
    CREATE (c:Candidate {
        id: $id,
        name: $name,
        university: $university,
        degree: $degree,
        location: $location
    })
    WITH c
    UNWIND $skills AS sk
    MERGE (s:Skill {name: sk.name})
    CREATE (c)-[:HAS_SKILL {
        proficiency: sk.proficiency,
        years_experience: sk.years_experience
    }]->(s)
    RETURN c.id AS id
    """

    params = {
        "id": candidate_id,
        "name": payload.name,
        "university": payload.university,
        "degree": payload.degree,
        "location": payload.location,
        "skills": skills_data
    }

    try:
        res = run_query(cypher, params)
        if not res:
            raise HTTPException(status_code=500, detail="Failed to create candidate node in graph database.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database transaction error: {str(e)}")

    # Return created candidate full profile
    return {
        "id": candidate_id,
        "name": payload.name,
        "university": payload.university,
        "degree": payload.degree,
        "location": payload.location,
        "skills": [
            {
                "name": sk.name,
                "proficiency": sk.proficiency,
                "years_experience": sk.years_experience
            }
            for sk in payload.skills
        ]
    }


@router.get("/{candidate_id}", summary="Get candidate details by ID")
async def get_candidate(candidate_id: str):
    """
    Fetch a single candidate's details, including skills and job applications.
    """
    cypher = """
    MATCH (c:Candidate {id: $candidateId})
    OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
    OPTIONAL MATCH (c)-[app:APPLIED_TO]->(j:Job)-[:POSTED_BY]->(co:Company)
    RETURN c.id AS id, c.name AS name, c.university AS university, c.degree AS degree, c.location AS location,
           collect(DISTINCT {
               name: s.name,
               proficiency: hs.proficiency,
               years_experience: hs.years_experience
           }) AS skills,
           collect(DISTINCT {
               job_id: j.id,
               job_title: j.title,
               company_name: co.name,
               applied_date: app.applied_date,
               status: app.status
           }) AS applications
    """

    records = run_query(cypher, {"candidateId": candidate_id})
    if not records or not records[0].get("id"):
        raise HTTPException(status_code=404, detail=f"Candidate with ID '{candidate_id}' not found.")

    cand = records[0]
    # Clean up empty optional match arrays if none existed
    cand["skills"] = [sk for sk in cand["skills"] if sk.get("name") is not None]
    cand["applications"] = [ap for ap in cand["applications"] if ap.get("job_id") is not None]

    return cand

