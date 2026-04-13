import random

class ThreatClassifier:
    def __init__(self):
        # In a real system, load a fine-tuned deep learning model here
        pass

    def classify(self, log_data: dict, anomaly_score: float) -> tuple[str, str]:
        """
        Given anomalous log data, classify the threat type and severity.
        """
        # Mock classification
        size = log_data.get("payload_size", 0)
        protocol = log_data.get("protocol", "TCP")
        
        if size > 20000:
            threat_type = "DDoS Attack"
            severity = "critical"
        elif protocol == "RDP" or log_data.get("port") == 3389:
            threat_type = "Brute Force"
            severity = "high"
        elif str(log_data.get("request_data", {})).find("SELECT") != -1:
            threat_type = "SQL Injection"
            severity = "critical"
        else:
            threat_types = ["Malware Exfiltration", "Port Scan", "Credential Stuffing"]
            threat_type = random.choice(threat_types)
            severity = "medium" if anomaly_score < 0.85 else "high"
            
        return threat_type, severity
