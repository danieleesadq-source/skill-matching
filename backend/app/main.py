from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db import close_driver
from app.api.health import router as health_router
from app.api.candidates import router as candidates_router
from app.api.jobs import router as jobs_router
from app.api.matches import router as matches_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan event handler for startup and shutdown actions.
    """
    logger_msg = "Skill-Match FastAPI Backend starting up..."
    print(logger_msg)
    yield
    print("Shutting down Skill-Match FastAPI Backend...")
    close_driver()


app = FastAPI(
    title="Skill-Match API",
    description="Backend API for candidate and job matching using CognoDB / Neo4j graph database.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend development (e.g., Vite React app running on port 5173)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health_router)
app.include_router(candidates_router)
app.include_router(jobs_router)
app.include_router(matches_router)


@app.get("/")
async def root():
    return {
        "name": "Skill-Match API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health"
    }
