import numpy as np
from sklearn.ensemble import IsolationForest

class AIModel:
    def __init__(self):
        # Initialize an Isolation Forest. In production, this would be trained
        # on historical data and user baseline.
        self.model = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
        # Synthetic baseline data to "warm up" the model
        baseline_hr = np.random.normal(70, 10, 500)
        baseline_sys = np.random.normal(120, 10, 500)
        X = np.column_stack((baseline_hr, baseline_sys))
        self.model.fit(X)

    def analyze_window(self, vitals_list):
        if not vitals_list:
            return 0.0, "low", [], []

        # Rule-based critical checks
        latest = vitals_list[-1]
        hr = latest.heartRate
        sys = latest.systolic

        anomalies = []
        recommendations = []
        critical = False

        if hr is not None:
            if hr > 150:
                anomalies.append(f"Heart rate critically high: {hr} BPM")
                recommendations.append("Stop physical exertion and rest immediately.")
                critical = True
            elif hr > 100:
                anomalies.append(f"Heart rate elevated: {hr} BPM")
                recommendations.append("Monitor heart rate; rest if you feel dizzy.")
            elif hr < 40:
                anomalies.append(f"Heart rate critically low: {hr} BPM")
                recommendations.append("Seek medical attention if symptomatic.")
                critical = True

        if sys is not None:
            if sys > 180:
                anomalies.append(f"Blood pressure critically high: {sys} mmHg")
                recommendations.append("Seek emergency medical care immediately.")
                critical = True
            elif sys > 140:
                anomalies.append(f"Blood pressure elevated: {sys} mmHg")
                recommendations.append("Monitor blood pressure and consult your doctor.")
            elif sys < 80:
                anomalies.append(f"Blood pressure critically low: {sys} mmHg")
                recommendations.append("Lie down and elevate legs; seek care if dizzy.")
                critical = True

        # ML-based anomaly detection
        ml_score = 0.0
        if hr is not None and sys is not None:
            # Predict returns 1 for inliers, -1 for outliers
            pred = self.model.predict([[hr, sys]])
            if pred[0] == -1:
                anomalies.append("AI detected an unusual physiological pattern.")
                ml_score = 0.5
        
        # Calculate final risk score
        base_score = 0.9 if critical else 0.5 if anomalies else 0.1
        final_score = min(1.0, base_score + ml_score)
        
        level = "low"
        if final_score > 0.8:
            level = "critical"
        elif final_score > 0.6:
            level = "high"
        elif final_score > 0.3:
            level = "medium"
            
        return final_score, level, anomalies, recommendations

ai_analyzer = AIModel()
