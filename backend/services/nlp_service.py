
import re
from collections import Counter

from vaderSentiment.vaderSentiment import (
    SentimentIntensityAnalyzer
)

from sklearn.feature_extraction.text import (
    ENGLISH_STOP_WORDS
)


analyzer = SentimentIntensityAnalyzer()


# ==========================================
# MOOD KEYWORDS
# ==========================================

MOOD_KEYWORDS = {
    "Overwhelmed": [
        "overwhelmed", "too much", "overloaded",
        "exhausting", "pressure"
    ],

    "Stressed": [
        "stressed", "stress", "deadline",
        "tense", "worried", "anxious"
    ],

    "Tired": [
        "tired", "exhausted", "sleepy",
        "fatigue", "low energy", "drained"
    ],

    "Sad": [
        "sad", "upset", "unhappy",
        "lonely", "disappointed"
    ],

    "Happy": [
        "happy", "excited", "joyful",
        "great", "proud"
    ],

    "Motivated": [
        "motivated", "focused", "productive",
        "confident", "inspired"
    ],

    "Calm": [
        "calm", "relaxed", "peaceful",
        "comfortable", "balanced"
    ]
}


# ==========================================
# OBSTACLE KEYWORDS
# ==========================================

OBSTACLE_KEYWORDS = {
    "Time management": [
        "no time", "not enough time",
        "busy", "deadline", "late"
    ],

    "Distraction": [
        "distracted", "phone", "social media",
        "scrolling", "procrastination"
    ],

    "Mental fatigue": [
        "tired", "exhausted", "sleepy",
        "fatigue", "low energy", "drained"
    ],

    "Difficulty concentrating": [
        "couldn't concentrate",
        "could not concentrate",
        "unable to focus",
        "couldn't focus",
        "cannot focus",
        "difficulty focusing"
    ],

    "Task difficulty": [
        "difficult", "confused", "hard",
        "didn't understand", "stuck"
    ],

    "Workload pressure": [
        "overwhelmed", "too much",
        "pressure", "overloaded",
        "heavy workload"
    ],

    "Low motivation": [
        "unmotivated", "bored",
        "didn't feel like", "no motivation"
    ]
}


# ==========================================
# WEIGHTED STRESS SIGNALS
# ==========================================

STRESS_KEYWORDS = {
    3: [
        "overwhelmed",
        "panic",
        "overloaded",
        "extremely stressed",
        "burned out",
        "burnt out"
    ],

    2: [
        "stressed",
        "stress",
        "pressure",
        "anxious",
        "worried",
        "deadline",
        "tense",
        "exhausted",
        "heavy workload",
        "frustrated"
    ],

    1: [
        "tired",
        "sleepy",
        "fatigue",
        "low energy",
        "drained",
        "busy",
        "not enough time",
        "couldn't concentrate",
        "could not concentrate",
        "unable to focus",
        "couldn't focus",
        "difficulty focusing"
    ]
}


# ==========================================
# TEXT PREPROCESSING
# ==========================================

def normalize_text(text):

    return (
        (text or "")
        .lower()
        .replace("’", "'")
        .replace("‘", "'")
    )


def preprocess_text(text):

    text = normalize_text(text)

    text = re.sub(r"[^a-z\s]", " ", text)

    words = text.split()

    return [
        word for word in words
        if word not in ENGLISH_STOP_WORDS
        and len(word) > 2
    ]


# ==========================================
# KEYWORD EXTRACTION
# ==========================================

def extract_keywords(text, limit=10):

    words = preprocess_text(text)

    counts = Counter(words)

    return [
        word for word, count
        in counts.most_common(limit)
    ]


# ==========================================
# KEYWORD MATCHING
# ==========================================

def count_matches(text, keywords):

    text = normalize_text(text)

    return sum(
        bool(
            re.search(
                r"\b" + re.escape(keyword) + r"\b",
                text
            )
        )
        for keyword in keywords
    )


# ==========================================
# MOOD DETECTION
# ==========================================

def detect_mood(text):

    text = normalize_text(text)

    scores = {
        mood: count_matches(text, keywords)
        for mood, keywords in MOOD_KEYWORDS.items()
    }

    highest_score = max(scores.values())

    if highest_score == 0:
        return "Uncertain", []

    emotions = [
        mood
        for mood, score in scores.items()
        if score > 0
    ]

    detected_mood = max(scores, key=scores.get)

    return detected_mood, emotions


# ==========================================
# OBSTACLE DETECTION
# ==========================================

def detect_obstacles(text):

    text = normalize_text(text)

    return [
        obstacle
        for obstacle, keywords
        in OBSTACLE_KEYWORDS.items()
        if count_matches(text, keywords) > 0
    ]


# ==========================================
# IMPROVED STRESS ESTIMATION
# ==========================================

def estimate_stress(text):

    text = normalize_text(text)

    if not text.strip():
        return None

    score = 0
    matched_keywords = []

    # Avoid counting the same phrase twice.
    remaining_text = text

    for weight in sorted(
        STRESS_KEYWORDS.keys(),
        reverse=True
    ):

        keywords = sorted(
            STRESS_KEYWORDS[weight],
            key=len,
            reverse=True
        )

        for keyword in keywords:

            pattern = (
                r"\b"
                + re.escape(keyword)
                + r"\b"
            )

            match = re.search(
                pattern,
                remaining_text
            )

            if not match:
                continue

            # Basic negation handling.
            prefix = remaining_text[
                max(0, match.start() - 25):
                match.start()
            ]

            if re.search(
                r"\b(?:not|never|no)\s+"
                r"(?:very\s+|really\s+)?$",
                prefix
            ):
                continue

            score += weight

            matched_keywords.append(keyword)

            remaining_text = re.sub(
                pattern,
                " ",
                remaining_text
            )

    # Do not invent a score when there
    # are no relevant textual signals.

    if not matched_keywords:
        return None

    return min(10, score)


# ==========================================
# MAIN NLP ANALYSIS
# ==========================================

def analyze_reflection(
    reflection,
    incomplete_reasons=""
):

    text = (
        f"{reflection or ''} "
        f"{incomplete_reasons or ''}"
    ).strip()

    if not text:

        return {
            "detected_mood": "Uncertain",
            "sentiment_score": None,
            "sentiment": "Unknown",
            "stress_score": None,
            "detected_emotions": [],
            "keywords": [],
            "detected_obstacles": [],
            "analysis_summary":
                "Not enough information.",
            "model_version":
                "vader-weighted-keywords-v2"
        }

    # VADER sentiment analysis

    sentiment = analyzer.polarity_scores(text)

    compound = sentiment["compound"]

    if compound >= 0.05:

        sentiment_label = "Positive"

    elif compound <= -0.05:

        sentiment_label = "Negative"

    else:

        sentiment_label = "Neutral"

    # Detect mood and emotions

    mood, emotions = detect_mood(text)

    # Detect obstacles

    obstacles = detect_obstacles(text)

    # Estimate stress-related signals

    stress = estimate_stress(text)

    if stress is None:

        stress_summary = (
            "Insufficient stress-related signals "
            "for an estimate."
        )

    else:

        stress_summary = (
            f"Experimental stress indicator: "
            f"{stress}/10."
        )

    return {
        "detected_mood": mood,

        "sentiment_score": round(compound, 3),

        "sentiment": sentiment_label,

        "stress_score": stress,

        "detected_emotions": emotions,

        "keywords": extract_keywords(text),

        "detected_obstacles": obstacles,

        "analysis_summary": (
            f"Possible mood: {mood}. "
            f"Sentiment: {sentiment_label}. "
            f"Possible obstacles: "
            f"{', '.join(obstacles) or 'Not identified'}. "
            f"{stress_summary}"
        ),

        "model_version":
            "vader-weighted-keywords-v2"
    }
