from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from model import ai_analyzer

app = FastAPI(title="SentinelCare AI Risk Service")

class VitalPayload(BaseModel):
    heartRate: Optional[float] = None
    systolic: Optional[float] = None
    diastolic: Optional[float] = None
    steps: Optional[int] = None
    calories: Optional[float] = None
    source: str = "ble"

class AnalyzeRequest(BaseModel):
    vitals: List[VitalPayload]

class RiskAssessmentResponse(BaseModel):
    riskScore: float
    riskLevel: str
    anomalies: List[str]
    recommendations: List[str]

@app.post("/analyze", response_model=RiskAssessmentResponse)
async def analyze_vitals(request: AnalyzeRequest):
    if not request.vitals:
        return RiskAssessmentResponse(
            riskScore=0.0,
            riskLevel="low",
            anomalies=[],
            recommendations=["Connect watch to start collecting vitals."]
        )
    
    score, level, anomalies, recommendations = ai_analyzer.analyze_window(request.vitals)
    
    return RiskAssessmentResponse(
        riskScore=score,
        riskLevel=level,
        anomalies=anomalies,
        recommendations=recommendations
    )

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "SentinelCare AI"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
