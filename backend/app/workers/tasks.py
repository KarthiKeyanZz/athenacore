import sys
import os
import datetime

# Append project root to path so celery can discover modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

import requests as http_requests
from app.workers.celery_worker import celery_app
from app.core.config import settings

# Lazy-loaded singletons
_anomaly_detector = None
_classifier = None
_groq_client = None


def get_anomaly_detector():
    global _anomaly_detector
    if _anomaly_detector is None:
        from app.ai.anomaly_model import AnomalyDetector
        _anomaly_detector = AnomalyDetector()
        print("[Celery] AnomalyDetector loaded.")
    return _anomaly_detector


def get_classifier():
    global _classifier
    if _classifier is None:
        from app.ai.classifier_model import ThreatClassifier
        _classifier = ThreatClassifier()
        print("[Celery] ThreatClassifier loaded.")
    return _classifier


def get_groq_client():
    global _groq_client
    if _groq_client is None:
        from app.llm.groq_client import GroqClient
        _groq_client = GroqClient()
        print("[Celery] GroqClient loaded.")
    return _groq_client


BACKEND_URL = settings.BACKEND_URL


@celery_app.task(name="app.workers.tasks.process_log", bind=True, max_retries=3)
def process_log(self, log_data: dict):
    """
    Process incoming log data:
    1. Broadcast raw log to UI immediately.
    2. Check for anomaly.
    3. If anomaly detected, classify threat + get LLM explanation.
    4. Broadcast threat to UI.
    """
    print(f"[Celery] Processing log from {log_data.get('source_ip', '?')}")

    # Broadcast log immediately to UI
    try:
        log_data_with_ts = {**log_data, "received_at": datetime.datetime.utcnow().isoformat()}
        resp = http_requests.post(
            f"{BACKEND_URL}/api/v1/ws/broadcast_log",
            json=log_data_with_ts,
            timeout=5,
        )
        print(f"[Celery] Log broadcast: {resp.status_code}")
    except Exception as e:
        print(f"[Celery] Error broadcasting log: {e}")

    # Run anomaly detection
    detector = get_anomaly_detector()
    score, is_anomaly = detector.predict(log_data)
    print(f"[Celery] Anomaly score={score:.3f}, is_anomaly={is_anomaly}")

    if is_anomaly:
        classifier = get_classifier()
        threat_type, severity = classifier.classify(log_data, score)

        threat_payload = {
            "anomaly_score": round(score, 4),
            "threat_type": threat_type,
            "severity": severity,
            "source_ip": log_data.get("source_ip", "unknown"),
            "destination_ip": log_data.get("destination_ip", "unknown"),
            "port": log_data.get("port", 0),
            "protocol": log_data.get("protocol", "unknown"),
        }

        # Get AI Explanation from Groq
        try:
            groq = get_groq_client()
            explanation = groq.explain_threat({
                "threat_type": threat_type,
                "severity": severity,
                "anomaly_score": score,
                "log_data": log_data,
            })
            threat_payload["llm_explanation"] = explanation
            print(f"[Celery] LLM explanation received ({len(explanation)} chars)")
        except Exception as e:
            threat_payload["llm_explanation"] = f"LLM unavailable: {e}"
            print(f"[Celery] LLM error: {e}")

        # Broadcast threat to UI via WebSocket
        try:
            resp = http_requests.post(
                f"{BACKEND_URL}/api/v1/ws/broadcast_threat",
                json=threat_payload,
                timeout=5,
            )
            print(f"[Celery] Threat broadcast: {resp.status_code}")
        except Exception as e:
            print(f"[Celery] Error broadcasting threat: {e}")

        return {"status": "anomaly_detected", **threat_payload}

    return {"status": "normal", "anomaly_score": round(score, 4)}
