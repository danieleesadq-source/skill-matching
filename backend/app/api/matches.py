from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from app.db import run_query

router = APIRouter(prefix="/api/matches", tags=["Matching Engine"])


@router.get(
    "/candidate/{candidate_id}/jobs",
    summary="Ranked skill-overlap matching (Query 2)"
)
async def match_jobs_for_candidate(
    candidate_id: str,
    limit: int = Query(10, ge=1, le=50)
):
    """
    Rank jobs for a candidate based on count of shared skills.
    Core Query 2: Ranked skill-overlap matching.
    """
    # Verify candidate exists first
    check_cand = run_query("MATCH (c:Candidate {id: $id}) RETURN c.id AS id", {"id": candidate_id})
    if not check_cand:
        raise HTTPException(status_code=404, detail=f"Candidate with ID '{candidate_id}' not found.")

    cypher = """
    MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)<-[rs:REQUIRES_SKILL]-(j:Job)
    OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
    WITH j, co, count(s) AS sharedSkills, collect(s.name) AS matchedSkills
    RETURN j.id AS job_id, j.title AS job, j.description AS description, j.location AS location,
           co.name AS company, sharedSkills, matchedSkills
    ORDER BY sharedSkills DESC
    LIMIT $limit
    """

    records = run_query(cypher, {"candidateId": candidate_id, "limit": limit})
    return {
        "candidate_id": candidate_id,
        "matches": records,
        "count": len(records)
    }


@router.get(
    "/candidate/{candidate_id}/companies",
    summary="Multi-hop traversal to matching companies & skills (Query 1)"
)
async def match_companies_for_candidate(
    candidate_id: str
):
    """
    Find companies whose jobs match a candidate's skills, and which skills connect them.
    Core Query 1: Multi-hop traversal (2+ hops).
    """
    check_cand = run_query("MATCH (c:Candidate {id: $id}) RETURN c.id AS id", {"id": candidate_id})
    if not check_cand:
        raise HTTPException(status_code=404, detail=f"Candidate with ID '{candidate_id}' not found.")

    cypher = """
    MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES_SKILL]-(j:Job)-[:POSTED_BY]->(co:Company)
    RETURN co.id AS company_id, co.name AS company, co.industry AS industry,
           j.id AS job_id, j.title AS job, collect(s.name) AS matchedSkills
    """

    records = run_query(cypher, {"candidateId": candidate_id})
    return {
        "candidate_id": candidate_id,
        "companies": records,
        "count": len(records)
    }


@router.get(
    "/job/{job_id}/candidates",
    summary="Location + proficiency filtered candidate matching (Query 3)"
)
async def match_candidates_for_job(
    job_id: str,
    limit: int = Query(10, ge=1, le=50)
):
    """
    Find best-matched candidates near a job's location with sufficient skill proficiency.
    Core Query 3: Location + proficiency filtered match.
    """
    check_job = run_query("MATCH (j:Job {id: $id}) RETURN j.id AS id", {"id": job_id})
    if not check_job:
        raise HTTPException(status_code=404, detail=f"Job with ID '{job_id}' not found.")

    cypher = """
    MATCH (j:Job {id: $jobId})-[:REQUIRES_SKILL]->(s:Skill)<-[hs:HAS_SKILL]-(c:Candidate)
    WHERE c.location = j.location AND hs.proficiency <> 'beginner'
    WITH c, count(s) AS sharedSkills, collect(s.name) AS matchedSkills
    RETURN c.id AS candidate_id, c.name AS candidate, c.university AS university,
           c.degree AS degree, c.location AS location, sharedSkills, matchedSkills
    ORDER BY sharedSkills DESC
    LIMIT $limit
    """

    records = run_query(cypher, {"jobId": job_id, "limit": limit})
    return {
        "job_id": job_id,
        "matches": records,
        "count": len(records)
    }
