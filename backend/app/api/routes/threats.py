from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db, engine
from app.models.db_models import Threat, Base

router = APIRouter()


@router.get("/")
def get_threats(db: Session = Depends(get_db)):
    """
    Returns a list of all detected threats from the database.
    """
    threats = db.query(Threat).order_by(Threat.detected_at.desc()).limit(100).all()
    return [
        {
            "id": t.id,
            "log_id": t.log_id,
            "detected_at": t.detected_at.isoformat() if t.detected_at else None,
            "threat_type": t.threat_type,
            "severity": t.severity,
            "anomaly_score": t.anomaly_score,
            "llm_explanation": t.llm_explanation,
            "status": t.status,
        }
        for t in threats
    ]
