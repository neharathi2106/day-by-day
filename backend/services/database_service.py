
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client
from fastapi import HTTPException

env_path = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(env_path)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")


def get_authenticated_client(access_token):

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Supabase configuration is missing."
        )

    if not access_token:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    client = create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )

    try:
        response = client.auth.get_user(access_token)
        user = response.user

        if not user:
            raise ValueError("Invalid user")

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token."
        )

    client.postgrest.auth(access_token)

    return client, user.id


def get_user_tasks(client, user_id, plan_id):

    response = (
        client.table("tasks")
        .select("*")
        .eq("user_id", user_id)
        .eq("plan_id", plan_id)
        .execute()
    )

    return response.data or []


def get_user_reflection(client, user_id, plan_id):

    response = (
        client.table("daily_reflections")
        .select("*")
        .eq("user_id", user_id)
        .eq("plan_id", plan_id)
        .limit(1)
        .execute()
    )

    records = response.data or []

    return records[0] if records else None


def get_historical_tasks(client, user_id, plan_id):

    response = (
        client.table("tasks")
        .select("*")
        .eq("user_id", user_id)
        .neq("plan_id", plan_id)
        .order("created_at", desc=True)
        .limit(200)
        .execute()
    )

    return response.data or []

def get_user_plan(client, user_id, plan_id):

    response = (
        client.table("daily_plans")
        .select("*")
        .eq("id", plan_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    records = response.data or []

    return records[0] if records else None


def prepare_task_record(task):

    return {
        "id": task.get("id"),
        "title": task.get("title") or "",
        "description": task.get("description") or "",
        "reason": task.get("reason_incomplete") or ""
    }


def get_previous_experiences(
    client, user_id, plan_id
):

    current_plan = get_user_plan(
        client, user_id, plan_id
    )

    if not current_plan:
        return []

    plans = (
        client.table("daily_plans")
        .select("id")
        .eq("user_id", user_id)
        .lt("plan_date", current_plan["plan_date"])
        .order("plan_date", desc=True)
        .limit(90)
        .execute()
    ).data or []

    plan_ids = [plan["id"] for plan in plans]

    if not plan_ids:
        return []

    tasks = (
        client.table("tasks")
        .select("*")
        .eq("user_id", user_id)
        .in_("plan_id", plan_ids)
        .neq("status", "completed")
        .order("created_at", desc=True)
        .limit(200)
        .execute()
    ).data or []

    experiences = []

    for task in tasks:

        record = prepare_task_record(task)

        recommendations = (
            client.table("recommendations")
            .select("*")
            .eq("user_id", user_id)
            .eq("original_task_id", task["id"])
            .order("created_at", desc=True)
            .limit(10)
            .execute()
        ).data or []

        for recommendation in recommendations:

            feedback = (
                client.table("recommendation_feedback")
                .select("*")
                .eq("user_id", user_id)
                .eq(
                    "recommendation_id",
                    recommendation["id"]
                )
                .order("created_at", desc=True)
                .limit(1)
                .execute()
            ).data or []

            if feedback and feedback[0].get(
                "was_helpful"
            ) is True:

                record["helpful_activity"] = (
                    recommendation["suggested_task"]
                )

                record["was_helpful"] = True

                record["activity_minutes"] = (
                    recommendation.get(
                        "estimated_minutes"
                    ) or 10
                )

                break

        experiences.append(record)

    return experiences

SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")


def get_admin_client():

    if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Backend database configuration is missing."
        )

    return create_client(
        SUPABASE_URL,
        SUPABASE_SECRET_KEY
    )



def save_mood_analysis(
    admin_client,
    user_id,
    reflection_id,
    analysis
):
    payload = {
        "user_id": user_id,
        "reflection_id": reflection_id,
        "detected_mood": analysis["detected_mood"],
        "sentiment_score": analysis["sentiment_score"],
        "stress_score": analysis["stress_score"],
        "detected_emotions": analysis["detected_emotions"],
        "keywords": analysis["keywords"],
        "detected_obstacles": analysis["detected_obstacles"],
        "analysis_summary": analysis["analysis_summary"],
        "model_version": analysis["model_version"]
    }

    response = (
        admin_client.table("mood_analysis")
        .upsert(
            payload,
            on_conflict="reflection_id,user_id"
        )
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=500,
            detail="Unable to save mood analysis."
        )

    return response.data[0]


def save_recommendations(
    admin_client,
    user_id,
    analysis_id,
    recommendations,
    owned_tasks
):

    allowed_ids = {
        str(task["id"])
        for task in owned_tasks
        if str(task["user_id"]) == str(user_id)
        and task.get("status") != "completed"
    }

    payload = []

    for item in recommendations:

        task_id = str(
            item.get("original_task_id") or ""
        )

        if task_id not in allowed_ids:
            raise HTTPException(
                status_code=403,
                detail="Invalid task ownership."
            )

        payload.append({
            "user_id": user_id,
            "analysis_id": analysis_id,
            "original_task_id": task_id,
            "suggested_task": item["suggested_task"],
            "recommendation_reason":
                item["recommendation_reason"],
            "estimated_minutes":
                item["estimated_minutes"],
            "similarity_score":
                item.get("similarity_score"),
            "status": "suggested"
        })

    if payload:

        admin_client.table("recommendations").upsert(
            payload,
            on_conflict=(
                "user_id,analysis_id,"
                "original_task_id,suggested_task"
            ),
            ignore_duplicates=True
        ).execute()

    response = (
        admin_client.table("recommendations")
        .select("*")
        .eq("user_id", user_id)
        .eq("analysis_id", analysis_id)
        .execute()
    )

    return response.data or []

