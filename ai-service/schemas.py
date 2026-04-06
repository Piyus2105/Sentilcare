from typing import List, Optional
from pydantic import BaseModel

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
