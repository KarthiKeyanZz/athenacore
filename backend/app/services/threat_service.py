from typing import List, Dict

class ThreatService:
    @staticmethod
    def format_threat_payload(celery_result: dict) -> dict:
        """
        Formats the output from the celery worker ML pipeline
        into a websocket-friendly payload.
        """
        return {
            "type": "new_threat",
            "data": {
                "threat_type": celery_result.get("threat_type"),
                "severity": celery_result.get("severity"),
                "anomaly_score": celery_result.get("anomaly_score"),
                "source_ip": celery_result.get("log_data", {}).get("source_ip"),
            }
        }
