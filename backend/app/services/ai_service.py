from sqlalchemy.orm import Session

from app.ai.graph import build_log_graph, build_preview_graph
from app.ai.tools import edit_interaction_tool
from app.schemas.ai import ChatLogResult, ChatPreview
from app.schemas.interaction import InteractionUpdate


def parse_interaction(db: Session, text: str) -> ChatPreview:
    graph = build_preview_graph(db)
    result = graph.invoke({"raw_text": text})

    return ChatPreview(
        extracted=result.get("extracted"),
        summary=result.get("summary"),
        sentiment=result.get("overall_sentiment") or (
            result.get("extracted").sentiment if result.get("extracted") else None
        ),
        follow_up=result.get("follow_up"),
    )


def log_interaction(db: Session, text: str) -> ChatLogResult:
    graph = build_log_graph(db)
    result = graph.invoke({"raw_text": text})

    return ChatLogResult(
        interaction_id=result.get("interaction_id"),
        extracted=result.get("extracted"),
        summary=result.get("summary"),
        sentiment=result.get("overall_sentiment") or (
            result.get("extracted").sentiment if result.get("extracted") else None
        ),
        follow_up=result.get("follow_up"),
    )


def edit_interaction(db: Session, interaction_id: int, payload: InteractionUpdate) -> None:
    edit_interaction_tool(db, interaction_id, payload)