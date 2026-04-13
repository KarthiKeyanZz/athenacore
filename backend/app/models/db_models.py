from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class LogEntry(Base):
    __tablename__ = "logs"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    source_ip = Column(String, index=True)
    destination_ip = Column(String)
    port = Column(Integer)
    protocol = Column(String)
    payload_size = Column(Integer)
    request_data = Column(JSON)
    status = Column(String, default="pending")  # pending, processed

class Threat(Base):
    __tablename__ = "threats"
    
    id = Column(Integer, primary_key=True, index=True)
    log_id = Column(Integer, ForeignKey("logs.id"), index=True)
    detected_at = Column(DateTime, default=datetime.utcnow)
    threat_type = Column(String, index=True) # e.g., DDoS, SQL Injection
    severity = Column(String) # low, medium, high, critical
    anomaly_score = Column(Float)
    llm_explanation = Column(Text, nullable=True)
    status = Column(String, default="active") # active, mitigated, false_positive
