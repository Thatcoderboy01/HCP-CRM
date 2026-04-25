from langchain_groq import ChatGroq

from app.core.config import settings


def get_llm() -> ChatGroq:
    return ChatGroq(
        api_key=settings.groq_api_key,
        model_name=settings.groq_model,
        temperature=0.2,
    )


def get_fallback_llm() -> ChatGroq:
    return ChatGroq(
        api_key=settings.groq_api_key,
        model_name=settings.groq_fallback_model,
        temperature=0.2,
    )
