from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

InteractionType = Literal["Meeting", "Call", "Email"]
SentimentType = Literal["Positive", "Neutral", "Negative"]


class InteractionBase(BaseModel):
    hcp_name: str = Field(..., min_length=2, max_length=255)
    interaction_type: InteractionType
    date_time: datetime
    topics_discussed: List[str] = Field(default_factory=list)
    notes: str = Field(..., min_length=4)
    materials_shared: List[str] = Field(default_factory=list)
    samples_distributed: List[str] = Field(default_factory=list)
    sentiment: SentimentType
    outcomes: str = Field(..., min_length=2)
    follow_up: str = Field(..., min_length=2)


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    hcp_name: Optional[str] = Field(None, min_length=2, max_length=255)
    interaction_type: Optional[InteractionType] = None
    date_time: Optional[datetime] = None
    topics_discussed: Optional[List[str]] = None
    notes: Optional[str] = Field(None, min_length=4)
    materials_shared: Optional[List[str]] = None
    samples_distributed: Optional[List[str]] = None
    sentiment: Optional[SentimentType] = None
    outcomes: Optional[str] = Field(None, min_length=2)
    follow_up: Optional[str] = Field(None, min_length=2)


class InteractionOut(InteractionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
