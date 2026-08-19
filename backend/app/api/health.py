from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from app.db import check_db_connection

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", summary="Confirm API and CognoDB DB connectivity")
async def health_check():
    """
    Check backend operational status and CognoDB / Neo4j database connectivity.
    """
    db_health = check_db_connection()
    
    if db_health.get("connected"):
        return {
            "status": "ok",
            "backend": "online",
            "database": db_health
        }
    else:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "error",
                "backend": "online",
                "database": db_health
            }
        )
