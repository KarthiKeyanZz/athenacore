import random

class AnomalyDetector:
    def __init__(self):
        # In a real system, load PyTorch/Scikit-learn model here
        # e.g. self.model = joblib.load('isolation_forest.pkl')
        pass

    def predict(self, log_data: dict) -> tuple[float, bool]:
        """
        Takes log data and returns (anomaly_score, boolean_flag)
        Scores above 0.70 are considered anomalies in this mock.
        """
        # Mock logic based on payload_size
        size = log_data.get("payload_size", 0)
        
        # Artificial anomaly induction for demonstration
        if size > 10000 or log_data.get("protocol") == "RDP":
            score = random.uniform(0.75, 0.99)
        else:
            score = random.uniform(0.1, 0.5)
            
        is_anomaly = score > 0.70
        return score, is_anomaly
