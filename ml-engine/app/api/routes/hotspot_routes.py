"""
JalDrishti ML Engine — Hotspot Detection Routes (Stub)
"""

from fastapi import APIRouter, HTTPException

from app.validation.input_validator import (
    HotspotPredictionRequest,
    HotspotPredictionResponse,
)

router = APIRouter(prefix="/predict", tags=["Hotspot Detection"])


@router.post("/hotspots", response_model=HotspotPredictionResponse)
async def predict_hotspot(request: HotspotPredictionRequest) -> HotspotPredictionResponse:
    """
    Predict flood risk for a candidate point.
    Uses Random Forest + XGBoost ensemble with Spatial CV.
    Returns risk_score, confidence, SHAP values.

    Implementation in Tier 2 (T2-F1).
    """
    raise HTTPException(
        status_code=501,
        detail="Hotspot model not yet loaded. Implementation in Tier 2.",
    )
