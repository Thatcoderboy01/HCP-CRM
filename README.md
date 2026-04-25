# AI-First CRM HCP Module

Production-grade module for logging Healthcare Professional (HCP) interactions using a structured form and an AI chat assistant powered by LangGraph and Groq LLMs.

## Overview

This system provides two ways to log interactions:
- Structured form for precise data entry
- Conversational AI assistant that extracts fields, summarizes, and suggests follow-ups

The architecture is modular and ready for production extension with authentication, audit logs, and analytics.

## Tech Stack

Frontend:
- React + Redux Toolkit (Vite)
- Clean, modern UI with Inter

Backend:
- FastAPI
- LangGraph
- Groq LLM (gemma2-9b-it primary, llama-3.3-70b-versatile fallback)
- PostgreSQL (or MySQL)

## Folder Structure

- frontend/ - React application
- backend/ - FastAPI application

## Backend Setup

1. Create a Python environment and install dependencies:

```
cd backend
python -m venv .venv
. .venv/Scripts/activate
pip install -r requirements.txt
```

2. Configure environment:

```
copy .env.example .env
```

Edit .env with your database URL and Groq API key.

3. Run the API:

```
uvicorn app.main:app --reload --port 8000
```

The backend auto-creates tables on startup. For production, replace this with migrations.

## Frontend Setup

1. Install dependencies:

```
cd frontend
npm install
```

2. Configure environment:

```
copy .env.example .env
```

3. Run the app:

```
npm run dev
```

## API Endpoints

CRUD:
- POST /interactions
- GET /interactions
- PUT /interactions/{id}
- DELETE /interactions/{id}

AI:
- POST /ai/parse - Extracts structured data and summary
- POST /ai/log - Extracts, summarizes, suggests follow-up, and stores in DB

## LangGraph Flow

Preview graph:
1. Extract structured data from text
2. Classify sentiment
3. Summarize notes
4. Suggest follow-up actions

Log graph:
1. Log interaction tool extracts, summarizes, classifies sentiment, suggests follow-up
2. Stores the interaction and returns the record ID

## LangGraph Tools

Minimum required tools are implemented:
- Log interaction tool (LLM extraction + summarize + store)
- Edit interaction tool (partial update + validation)
- Summarize interaction tool
- Suggest follow-up tool
- Sentiment analysis tool

## Data Model

Table: interactions
- id
- hcp_name
- interaction_type
- date_time
- topics_discussed
- notes
- materials_shared
- samples_distributed
- sentiment
- outcomes
- follow_up
- created_at

## UX Notes

- Structured form with inline validation
- AI chat supports voice-to-text if the browser allows it
- Preview card shows extracted fields before logging
- Loading and error states are surfaced in the UI
