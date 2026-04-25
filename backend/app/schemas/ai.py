from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

InteractionType = Literal["Meeting", "Call", "Email"]
SentimentType = Literal["Positive", "Neutral", "Negative"]


class ChatRequest(BaseModel):
    text: str = Field(..., min_length=4)


class ExtractedInteraction(BaseModel):
    hcp_name: str = Field("", description="HCP full name")
    interaction_type: InteractionType = "Meeting"
    date_time: Optional[datetime] = None
    topics_discussed: List[str] = Field(default_factory=list)
    notes: str = ""
    materials_shared: List[str] = Field(default_factory=list)
    samples_distributed: List[str] = Field(default_factory=list)
    sentiment: SentimentType = "Neutral"
    outcomes: str = ""
    follow_up: str = ""


class ChatPreview(BaseModel):
    extracted: ExtractedInteraction
    summary: str
    sentiment: SentimentType
    follow_up: str


class ChatLogResult(BaseModel):
    interaction_id: int
    extracted: ExtractedInteraction
    summary: str
    sentiment: SentimentType
    follow_up: str
