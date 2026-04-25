from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import configure_logging
from app.database.base import Base
from app.database.session import engine
from app.routers import ai, health, interactions

configure_logging()

app = FastAPI(title="AI-First CRM HCP", version="1.0.0")

origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


# ✅ FIX HERE (IMPORTANT)
app.include_router(health)
app.include_router(interactions)
app.include_router(ai)