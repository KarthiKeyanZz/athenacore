from fastapi import APIRouter, Depends, HTTPException
from app.schemas.log_schema import LogEntryCreate
from app.services.log_service import LogService

router = APIRouter()

@router.post("/")
def ingest_log(log: LogEntryCreate):
    try:
        return LogService.ingest_log(log)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
