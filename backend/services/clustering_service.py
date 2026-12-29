
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity


def cluster_tasks(tasks, n_clusters=3):

    texts = [
        str(task.get("title") or "") + " " +
        str(task.get("description") or "") + " " +
        str(task.get("reason") or "")
        for task in tasks
    ]

    if len(tasks) < 3:
        return {
            "status": "insufficient_data",
            "message": "At least 3 task records are required.",
            "clusters": []
        }

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        max_features=1000
    )

    try:
        vectors = vectorizer.fit_transform(texts)
    except ValueError:
        return {
            "status": "insufficient_text",
            "clusters": []
        }

    unique_vectors = len({
        tuple(row.indices) + tuple(row.data)
        for row in vectors
        if row.nnz > 0
    })

    if unique_vectors < 2:
        return {
            "status": "insufficient_diversity",
            "clusters": []
        }

    k = min(
        max(2, n_clusters),
        unique_vectors,
        len(tasks)
    )

    model = KMeans(
        n_clusters=k,
        random_state=42,
        n_init=10
    )

    labels = model.fit_predict(vectors)

    feature_names = vectorizer.get_feature_names_out()

    clusters = []

    for cluster_id in range(k):

        members = [
            task
            for task, label in zip(tasks, labels)
            if int(label) == cluster_id
        ]

        if not members:
            continue

        top_indices = (
            model.cluster_centers_[cluster_id]
            .argsort()[::-1][:5]
        )

        keywords = [
            str(feature_names[index])
            for index in top_indices
            if model.cluster_centers_[cluster_id][index] > 0
        ]

        clusters.append({
            "cluster_id": cluster_id,
            "cluster_label": " / ".join(keywords[:2]),
            "keywords": keywords,
            "task_count": len(members),
            "tasks": members
        })

    return {
        "status": "success",
        "total_tasks": len(tasks),
        "number_of_clusters": len(clusters),
        "clusters": clusters
    }


def find_similar_tasks(
    current_text,
    historical_tasks,
    top_n=3
):

    if not historical_tasks or not current_text.strip():
        return []

    history_texts = [
        str(task.get("title") or "") + " " +
        str(task.get("description") or "") + " " +
        str(task.get("reason") or "")
        for task in historical_tasks
    ]

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    try:
        history_vectors = vectorizer.fit_transform(
            history_texts
        )
    except ValueError:
        return []

    current_vector = vectorizer.transform(
        [current_text]
    )

    similarities = cosine_similarity(
        current_vector,
        history_vectors
    )[0]

    ranked_indices = similarities.argsort()[::-1]

    results = []

    for index in ranked_indices[:top_n]:

        score = float(similarities[index])

        if score <= 0:
            continue

        results.append({
            "task": historical_tasks[int(index)],
            "similarity_score": round(score, 4)
        })

    return results
