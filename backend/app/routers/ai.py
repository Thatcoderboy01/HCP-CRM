from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.ai import ChatLogResult, ChatPreview, ChatRequest
from app.services.ai_service import log_interaction, parse_interaction

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/parse", response_model=ChatPreview)
def parse(payload: ChatRequest, db: Session = Depends(get_db)):
    return parse_interaction(db, payload.text)


@router.post("/log", response_model=ChatLogResult)
def log(payload: ChatRequest, db: Session = Depends(get_db)):
    try:
        return log_interaction(db, payload.text)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))
