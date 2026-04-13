from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ThreatBase(BaseModel):
    log_id: int
    threat_type: str
    severity: str
    anomaly_score: float

class ThreatCreate(ThreatBase):
    llm_explanation: Optional[str] = None

class ThreatResponse(ThreatBase):
    id: int
    detected_at: datetime
    llm_explanation: Optional[str] = None
    status: str

    class Config:
        from_attributes = True
