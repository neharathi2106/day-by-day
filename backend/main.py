
import os
from pathlib import Path
from uuid import UUID

from dotenv import load_dotenv

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from pydantic import BaseModel, Field

from services.nlp_service import analyze_reflection

from services.clustering_service import (
    cluster_tasks,
    find_similar_tasks
)

from services.recommendation_service import (
    generate_recommendations
)

from services.database_service import (
    get_authenticated_client,
    get_user_plan,
    get_user_tasks,
    get_user_reflection,
    get_previous_experiences,
    prepare_task_record,
    get_admin_client,
    save_mood_analysis,
    save_recommendations
)


# ==========================================
# DAY BY DAY — ENVIRONMENT CONFIGURATION
# ==========================================

env_path = Path(__file__).resolve().parent / ".env"

load_dotenv(env_path)


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Day by Day AI API",
    description=(
        "AI-powered personal growth, productivity "
        "and reflection assistant."
    ),
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# LOCAL DEVELOPMENT + RENDER DEPLOYMENT
# ==========================================

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=[
        "Authorization",
        "Content-Type"
    ]
)


# ==========================================
# AUTHENTICATION
# ==========================================

security = HTTPBearer()
def require_authenticated_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    client, user_id = get_authenticated_client(
        credentials.credentials
    )

    return user_id


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():

    return {
        "application": "Day by Day AI",
        "version": "1.0.0",
        "status": "running",
        "message": "Welcome to Day by Day AI Backend"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "backend": "FastAPI",
        "ai_services": "NLP available"
    }


# ==========================================
# NLP REFLECTION REQUEST
# ==========================================

class ReflectionRequest(BaseModel):

    reflection: str = Field(
        default="",
        max_length=10000
    )

    incomplete_reasons: str = Field(
        default="",
        max_length=10000
    )


# ==========================================
# SENTIMENT AND MOOD ANALYSIS
# ==========================================

@app.post(
    "/analyze",
    dependencies=[Depends(require_authenticated_user)]
)
def analyze(data: ReflectionRequest):

    return analyze_reflection(
        data.reflection,
        data.incomplete_reasons
    )


# ==========================================
# TASK DATA MODEL
# ==========================================

class TaskRecord(BaseModel):

    title: str = Field(
        max_length=500
    )

    description: str = Field(
        default="",
        max_length=2000
    )

    reason: str = Field(
        default="",
        max_length=2000
    )


# ==========================================
# TASK CLUSTERING REQUEST
# ==========================================

class ClusterRequest(BaseModel):

    tasks: list[TaskRecord] = Field(
        max_length=500
    )

    n_clusters: int = Field(
        default=3,
        ge=2,
        le=10
    )


# ==========================================
# TASK SIMILARITY REQUEST
# ==========================================

class SimilarityRequest(BaseModel):

    current_text: str = Field(
        max_length=5000
    )

    historical_tasks: list[TaskRecord] = Field(
        max_length=500
    )


# ==========================================
# TASK CLUSTERING ENDPOINT
# ==========================================

@app.post(
    "/cluster",
    dependencies=[Depends(require_authenticated_user)]
)
def create_clusters(data: ClusterRequest):

    tasks = [
        task.model_dump()
        for task in data.tasks
    ]

    return cluster_tasks(
        tasks,
        data.n_clusters
    )


# ==========================================
# TASK SIMILARITY ENDPOINT
# ==========================================

@app.post(
    "/similarity",
    dependencies=[Depends(require_authenticated_user)]
)
def similar_tasks(data: SimilarityRequest):

    history = [
        task.model_dump()
        for task in data.historical_tasks
    ]

    return {
        "similar_tasks": find_similar_tasks(
            data.current_text,
            history
        )
    }


# ==========================================
# HISTORICAL EXPERIENCE MODEL
# ==========================================

class HistoricalTask(TaskRecord):

    helpful_activity: str | None = Field(
        default=None,
        max_length=500
    )

    was_helpful: bool = False

    activity_minutes: int = Field(
        default=10,
        ge=1,
        le=1440
    )


# ==========================================
# RECOMMENDATION REQUEST
# ==========================================

class RecommendationRequest(BaseModel):

    reflection: str = Field(
        default="",
        max_length=10000
    )

    incomplete_reasons: str = Field(
        default="",
        max_length=10000
    )

    incomplete_tasks: list[TaskRecord] = Field(
        max_length=100
    )

    historical_tasks: list[HistoricalTask] = Field(
        default_factory=list,
        max_length=500
    )


# ==========================================
# PERSONALIZED RECOMMENDATIONS
# ==========================================

@app.post(
    "/recommend",
    dependencies=[Depends(require_authenticated_user)]
)
def recommend(data: RecommendationRequest):

    return generate_recommendations(
        data.reflection,
        data.incomplete_reasons,
        [
            task.model_dump()
            for task in data.incomplete_tasks
        ],
        [
            task.model_dump()
            for task in data.historical_tasks
        ]
    )


# ==========================================
# DAILY ANALYSIS REQUEST
# ==========================================

class AnalyzeDayRequest(BaseModel):

    plan_id: UUID


# ==========================================
# AUTHENTICATED DAILY AI ANALYSIS
# ==========================================

@app.post("/analyze-day")
def analyze_day(
    data: AnalyzeDayRequest,
    credentials: HTTPAuthorizationCredentials = Depends(
        security
    )
):

    # ======================================
    # STEP 1 — AUTHENTICATE USER
    # ======================================

    client, user_id = get_authenticated_client(
        credentials.credentials
    )

    plan_id = str(data.plan_id)


    # ======================================
    # STEP 2 — VERIFY DAILY PLAN OWNERSHIP
    # ======================================

    plan = get_user_plan(
        client,
        user_id,
        plan_id
    )

    if not plan:

        raise HTTPException(
            status_code=404,
            detail="Daily plan not found."
        )


    # ======================================
    # STEP 3 — LOAD NIGHT REFLECTION
    # ======================================

    reflection = get_user_reflection(
        client,
        user_id,
        plan_id
    )

    if not reflection:

        raise HTTPException(
            status_code=404,
            detail="Save your night reflection first."
        )


    # ======================================
    # STEP 4 — LOAD USER TASKS
    # ======================================

    tasks = get_user_tasks(
        client,
        user_id,
        plan_id
    )


    # ======================================
    # STEP 5 — IDENTIFY INCOMPLETE TASKS
    # ======================================

    incomplete_tasks = [
        prepare_task_record(task)
        for task in tasks
        if task.get("status") != "completed"
    ]


    # ======================================
    # STEP 6 — LOAD PREVIOUS EXPERIENCES
    # ======================================

    history = get_previous_experiences(
        client,
        user_id,
        plan_id
    )


    # ======================================
    # STEP 7 — GENERATE AI INSIGHTS
    # ======================================

    result = generate_recommendations(
        reflection.get("daily_summary") or "",
        reflection.get("incomplete_reasons") or "",
        incomplete_tasks,
        history
    )


    # ======================================
    # STEP 8 — CREATE BACKEND ADMIN CLIENT
    # ======================================

    # The secret key remains on the backend.
    # User authentication and plan ownership
    # have already been verified.

    admin_client = get_admin_client()


    # ======================================
    # STEP 9 — SAVE MOOD ANALYSIS
    # ======================================

    saved_analysis = save_mood_analysis(
        admin_client,
        user_id,
        reflection["id"],
        result["analysis"]
    )


    # ======================================
    # STEP 10 — SAVE RECOMMENDATIONS
    # ======================================

    saved_recommendations = save_recommendations(
        admin_client,
        user_id,
        saved_analysis["id"],
        result["recommendations"],
        tasks
    )


    # ======================================
    # STEP 11 — RETURN ANALYSIS RESULTS
    # ======================================

    return {
        **result,
        "plan_id": plan_id,
        "reflection_id": reflection["id"],
        "analysis_id": saved_analysis["id"],
        "historical_records": len(history),
        "saved_recommendations": saved_recommendations,
        "storage_status": "saved"
    }
