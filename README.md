
<div align="center">

<img src="public/favicon.svg" width="85" alt="Day by Day Logo"/>

# day by day.

### One meaningful moment at a time.

An AI-powered personal growth and productivity companion.

[Live Website](https://day-by-day-1.onrender.com) ·
[API Documentation](https://day-by-day-x689.onrender.com/docs)

![React](https://img.shields.io/badge/React-Frontend-65483E)
![Python](https://img.shields.io/badge/Python-Backend-B77E69)
![FastAPI](https://img.shields.io/badge/FastAPI-API-925B48)
![Supabase](https://img.shields.io/badge/Supabase-Database-52694D)
![Render](https://img.shields.io/badge/Render-Deployed-DDB19F)
![AI](https://img.shields.io/badge/AI-NLP%20%26%20ML-80503F)

</div>

---

## About the Project

Day by Day is a full-stack, AI-powered productivity
and personal growth application designed to help
individuals plan intentionally, reflect on their
experiences and understand their everyday patterns.

Unlike conventional productivity applications,
Day by Day combines task management with emotional
reflection, focus sessions and personalized activity
recommendations.

The platform encourages sustainable productivity
rather than perfection.

> Life is more than a to-do list. Make space for
> your goals, your feelings and the person you're
> becoming.

## Problem Statement

Traditional productivity applications primarily
focus on task completion without considering the
emotional and behavioral factors that influence
productivity.

Day by Day explores how natural language processing,
machine learning and historical user feedback can
support more personalized productivity experiences.

## Key Features

| Feature | Description |
|---|---|
| Morning Planner | Plan daily activities with intention. |
| My Tasks | Create, organize and complete daily tasks. |
| Focus Space | Manage timed focus and break sessions. |
| Night Reflection | Reflect on achievements and challenges. |
| AI Insights | Analyze sentiment, possible mood and obstacles. |
| Recommendations | Discover context-aware supportive activities. |
| Feedback System | Record whether recommended activities were helpful. |
| Mood Calendar | Explore emotional patterns over time. |
| Growth Garden | Earn growth points through meaningful activities. |
| Daily Affirmations | Receive gentle daily reminders. |
| Analytics | Visualize productivity and personal progress. |
| Dynamic Dashboard | Time-aware greetings and illustrations. |
| Authentication | Signup, login, email verification and password recovery. |

## Technology Stack

### Frontend

- React.js
- JavaScript
- Vite
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- HTML5 and CSS3

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- REST API

### Artificial Intelligence and Machine Learning

- Natural Language Processing
- VADER Sentiment Analysis
- NLTK
- Scikit-learn
- NumPy
- Pandas
- Text similarity and task clustering
- Context-aware recommendation logic

### Database and Authentication

- Supabase
- PostgreSQL
- Supabase Authentication
- JWT-based API authentication
- Row Level Security (RLS)
- PostgreSQL functions and triggers

### Deployment

- Git and GitHub
- Render Static Site
- Render Web Service

## Artificial Intelligence Workflow

The AI system processes daily reflections,
incomplete tasks and previous user experiences
to generate supportive insights and recommendations.

### 1. Natural Language Processing

Processes written reflections to identify
emotional language, keywords and possible
productivity obstacles.

### 2. Sentiment Analysis

Uses VADER sentiment analysis to estimate
positive, neutral or negative sentiment.

### 3. Mood and Stress Indicators

Identifies possible mood patterns and generates
experimental stress-related indicators based
on textual signals.

### 4. Task Clustering

Groups related task experiences to explore
recurring productivity challenges.

### 5. Text Similarity

Compares current challenges with previous
task experiences to identify relevant patterns.

### 6. Personalized Recommendation System

Suggests supportive activities using detected
obstacles, incomplete tasks and historical
helpfulness feedback.

### 7. Feedback-Based Personalization

Stores user feedback so that previously helpful
activities can inform future recommendations.

This approach uses historical feedback rather
than claiming to continuously retrain an AI model.

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> A[Supabase Authentication]
    F --> D[Supabase PostgreSQL]
    F -->|Authenticated REST API| B[FastAPI Backend]

    B --> N[NLP and Sentiment Analysis]
    B --> C[Task Clustering and Similarity]
    B --> R[Recommendation Engine]

    N --> R
    C --> R
    R --> D

    D --> F
    F -->|Activity Feedback| D
    D -->|Historical Experiences| B
```

## Daily User Journey

```mermaid
flowchart LR
    A[Morning Planning] --> B[Daily Tasks]
    B --> C[Focus Sessions]
    C --> D[Night Reflection]
    D --> E[AI Insights]
    E --> F[Recommendations]
    F --> G[User Feedback]
    G --> H[Future Personalization]
```

## Growth Garden

Day by Day includes a gamified growth system
that rewards meaningful everyday activities.

| Activity | Growth Points |
|---|---:|
| Complete a task | +1 |
| Save a daily reflection | +3 |
| Complete a focus session | +2 |
| Complete a recommendation | +1 |

Growth rewards are managed through database
functions and triggers, with duplicate reward
prevention implemented.

## Database Structure

| Table | Purpose |
|---|---|
| profiles | User profile information |
| daily_plans | Daily planning records |
| tasks | User tasks |
| daily_reflections | Written reflections |
| mood_analysis | AI-generated insights |
| recommendations | Suggested activities |
| recommendation_feedback | User feedback |
| task_clusters | Task pattern information |
| focus_sessions | Focus session records |
| garden_progress | Growth progress |
| garden_events | Growth reward history |

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Backend information |
| GET | /health | Service health check |
| POST | /analyze | Reflection analysis |
| POST | /cluster | Task clustering |
| POST | /similarity | Historical task similarity |
| POST | /recommend | Activity recommendations |
| POST | /analyze-day | Authenticated daily analysis |

All POST AI endpoints require authentication.

## Security and Privacy

The application implements:

- Supabase authentication
- Access token validation
- Protected frontend routes
- User ownership checks
- Row Level Security on database tables
- Restricted database function permissions
- Backend-only secret credentials
- Configured CORS origins
- Server-side growth reward calculations

Additional security testing, including cross-user
access verification and API rate limiting,
is part of ongoing development.

## Project Structure

```text
day-by-day/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── services/
│       ├── nlp_service.py
│       ├── clustering_service.py
│       ├── recommendation_service.py
│       └── database_service.py
│
├── public/
│   └── favicon.svg
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

## Local Installation

### Clone the repository

```bash
git clone https://github.com/neharathi2106/day-by-day.git
cd day-by-day
```

### Frontend setup

```bash
npm ci
```

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_AI_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

### Backend setup

Use Python 3.13.9, the local development version.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_backend_secret_key
ALLOWED_ORIGINS=http://localhost:5173
```

Start the backend:

```bash
python -m uvicorn main:app --reload --port 8000
```

A configured Supabase project with the required
database tables, policies, functions and triggers
is also necessary for full local functionality.

Never commit environment files or secret keys.

## Live Deployment

| Component | Platform |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Version Control | GitHub |

**Live Application**

https://day-by-day-1.onrender.com

**Backend API**

https://day-by-day-x689.onrender.com

The free backend instance may require additional
startup time after periods of inactivity.

## Future Enhancements

- Advanced behavioral pattern recognition
- Improved recommendation ranking
- Multilingual reflection analysis
- Weekly personalized growth summaries
- Progressive Web App support
- Performance optimization
- API rate limiting
- Expanded automated security testing
- Comprehensive AI evaluation

## Disclaimer

Day by Day is designed for productivity,
personal reflection and educational purposes.

AI-generated mood and stress indicators are
experimental text-based estimates and are not
medical or psychological diagnoses.

The application is not a replacement for
professional mental health support.

## Developer

**Neha Rathi**

B.Tech — Artificial Intelligence

Interested in Artificial Intelligence,
Machine Learning, Natural Language Processing
and Full-Stack Development.

[GitHub Profile](https://github.com/neharathi2106)

---

<div align="center">

### Your journey. Your rhythm. Your space.

Designed and developed with care by **Neha Rathi**.

**day by day.**

One meaningful moment at a time.

© 2026 Day by Day.

</div>
