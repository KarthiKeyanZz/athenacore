from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class LogEntryBase(BaseModel):
    source_ip: str
    destination_ip: str
    port: int
    protocol: str
    payload_size: int
    request_data: Optional[Dict[str, Any]] = None

class LogEntryCreate(LogEntryBase):
    pass

class LogEntryResponse(LogEntryBase):
    id: int
    timestamp: datetime
    status: str

    class Config:
        from_attributes = True
