import os
import logging
from typing import Dict, Any, Optional
from neo4j import GraphDatabase, Driver
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

logger = logging.getLogger("skill_match.db")

NEO4J_URI = os.getenv("NEO4J_URI", "bolt://localhost:7687")
NEO4J_USER = os.getenv("NEO4J_USER", os.getenv("NEO4J_USERNAME", "neo4j"))
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD", "password")

_driver: Optional[Driver] = None


def get_driver() -> Driver:
    """
    Get or create the singleton Neo4j/CognoDB driver instance.
    """
    global _driver
    if _driver is None:
        try:
            logger.info(f"Connecting to CognoDB/Neo4j at {NEO4J_URI}")
            _driver = GraphDatabase.driver(
                NEO4J_URI,
                auth=(NEO4J_USER, NEO4J_PASSWORD)
            )
        except Exception as e:
            logger.error(f"Failed to create Neo4j driver: {e}")
            raise e
    return _driver


def close_driver() -> None:
    """
    Close the Neo4j driver instance on application shutdown.
    """
    global _driver
    if _driver is not None:
        logger.info("Closing CognoDB/Neo4j connection driver")
        _driver.close()
        _driver = None


def check_db_connection() -> Dict[str, Any]:
    """
    Verify DB connectivity and run a basic Cypher ping query.
    Returns status and connectivity details.
    """
    try:
        driver = get_driver()
        driver.verify_connectivity()
        with driver.session() as session:
            result = session.run("RETURN 1 AS ping")
            record = result.single()
            if record and record["ping"] == 1:
                return {
                    "status": "healthy",
                    "connected": True,
                    "uri": NEO4J_URI,
                    "message": "Successfully connected to CognoDB/Neo4j database."
                }
            else:
                return {
                    "status": "unhealthy",
                    "connected": False,
                    "uri": NEO4J_URI,
                    "message": "Unexpected ping result from database."
                }
    except Exception as e:
        logger.warning(f"CognoDB connectivity check failed: {e}")
        return {
            "status": "unhealthy",
            "connected": False,
            "uri": NEO4J_URI,
            "error": str(e),
            "message": f"Could not reach CognoDB database at {NEO4J_URI}. Please verify your connection credentials in .env."
        }


def run_query(query: str, parameters: Optional[Dict[str, Any]] = None) -> list:
    """
    Execute a Cypher query with parameters and return list of record dicts.
    Always uses driver-level parameterization to prevent Cypher injection.
    """
    driver = get_driver()
    with driver.session() as session:
        result = session.run(query, parameters or {})
        return [record.data() for record in result]
