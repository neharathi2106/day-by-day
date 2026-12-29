
from services.nlp_service import analyze_reflection

from services.clustering_service import (
    cluster_tasks,
    find_similar_tasks
)


ACTIVITY_LIBRARY = {
    "Mental fatigue": [
        ("Take a quiet rest break", 15),
        ("Go for a gentle walk", 10),
        ("Listen to relaxing music", 10)
    ],

    "Time management": [
        ("Prepare a short priority list", 5),
        ("Organize tomorrow's schedule", 10),
        ("Prepare materials for the next task", 10)
    ],

    "Distraction": [
        ("Put your phone away and organize your desk", 5),
        ("Read a few pages of a book", 10),
        ("Take a screen-free break", 10)
    ],

    "Difficulty concentrating": [
        ("Take a short screen-free break", 10),
        ("Organize your study materials", 5),
        ("Try a gentle stretching activity", 5)
    ],

    "Task difficulty": [
        ("Watch a beginner-friendly tutorial", 15),
        ("Review a simpler related concept", 10),
        ("Write down questions to ask for help", 5)
    ],

    "Workload pressure": [
        ("Organize tasks into smaller steps", 10),
        ("Take a relaxing break", 10),
        ("Prepare a realistic plan for tomorrow", 10)
    ],

    "Low motivation": [
        ("Complete a small enjoyable activity", 10),
        ("Listen to your favourite music", 10),
        ("Write down one achievable goal", 5)
    ]
}


def generate_recommendations(
    reflection,
    incomplete_reasons,
    incomplete_tasks,
    historical_tasks
):

    analysis = analyze_reflection(
        reflection,
        incomplete_reasons
    )

    clusters = cluster_tasks(
        historical_tasks,
        n_clusters=3
    )

    recommendations = []

    for task in incomplete_tasks:

        title = task.get("title", "")
        task_id = task.get("id")
        reason = task.get("reason", "")

        current_text = (
            f"{title} {reason} "
            f"{incomplete_reasons} {reflection}"
        )

        task_analysis = analyze_reflection(
            reflection,
            f"{reason} {incomplete_reasons}"
        )

        obstacles = task_analysis["detected_obstacles"]

        similar_tasks = find_similar_tasks(
            current_text,
            historical_tasks,
            top_n=3
        )

        # Prefer activities that helped in similar
        # historical situations.

        historical_match = None

        for match in similar_tasks:

            previous = match["task"]

            if (
                match["similarity_score"] >= 0.3
                and previous.get("was_helpful") is True
                and previous.get("helpful_activity")
            ):
                historical_match = match
                break

        if historical_match:

            previous = historical_match["task"]

            recommendations.append({
                "original_task": title,
                "original_task_id": task_id,
                "suggested_task":
                    previous["helpful_activity"],
                "estimated_minutes":
                    previous.get("activity_minutes", 10),
                "recommendation_reason":
                    "This activity was helpful in a "
                    "similar previous situation.",
                "similarity_score":
                    historical_match["similarity_score"],
                "source": "historical_feedback"
            })

            continue

        # Cold-start recommendations when
        # helpful historical feedback is unavailable.

        candidates = []

        for obstacle in obstacles:

            for activity, minutes in ACTIVITY_LIBRARY.get(
                obstacle, []
            ):

                if activity.casefold() == title.casefold():
                    continue

                if activity not in [
                    item["suggested_task"]
                    for item in candidates
                ]:

                    candidates.append({
                        "original_task": title,
                        "original_task_id": task_id,
                        "suggested_task": activity,
                        "estimated_minutes": minutes,
                        "recommendation_reason":
                            f"May help address {obstacle.lower()}.",
                        "similarity_score": None,
                        "source": "obstacle_based"
                    })

        if not candidates:

            candidates.append({
                "original_task": title,
                "original_task_id": task_id,
                "suggested_task":
                    "Take a short break and review your priorities",
                "estimated_minutes": 10,
                "recommendation_reason":
                    "No clear obstacle or helpful historical "
                    "pattern was identified.",
                "similarity_score": None,
                "source": "general_suggestion"
            })

        recommendations.extend(candidates[:3])

    return {
        "status": "success",
        "analysis": analysis,
        "clustering": clusters,
        "recommendations": recommendations,
        "total_recommendations": len(recommendations),
        "model_version": "mivelle-hybrid-v1"
    }
