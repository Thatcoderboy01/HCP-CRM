from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.ai.tools import edit_interaction_tool
from app.schemas.interaction import InteractionCreate, InteractionOut, InteractionUpdate
from app.services.interaction_service import (
    create_interaction,
    delete_interaction,
    get_interaction,
    list_interactions,
)

router = APIRouter(prefix="/interactions", tags=["interactions"])


@router.post("", response_model=InteractionOut, status_code=status.HTTP_201_CREATED)
def create(payload: InteractionCreate, db: Session = Depends(get_db)):
    return create_interaction(db, payload)


@router.get("", response_model=list[InteractionOut])
def list_all(db: Session = Depends(get_db)):
    return list_interactions(db)


@router.put("/{interaction_id}", response_model=InteractionOut)
def update(interaction_id: int, payload: InteractionUpdate, db: Session = Depends(get_db)):
    try:
        return edit_interaction_tool(db, interaction_id, payload)
    except ValueError:
        raise HTTPException(status_code=404, detail="Interaction not found")


@router.delete("/{interaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove(interaction_id: int, db: Session = Depends(get_db)):
    interaction = get_interaction(db, interaction_id)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    delete_interaction(db, interaction)
    return None
