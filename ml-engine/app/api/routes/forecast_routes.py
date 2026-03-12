"""
JalDrishti ML Engine — Forecast Routes (Stub)
"""

from fastapi import APIRouter, HTTPException

from app.validation.input_validator import ForecastRequest, ForecastResponse

router = APIRouter(prefix="/predict", tags=["Flood Forecast"])


@router.post("/forecast/{ward_id}", response_model=ForecastResponse)
async def predict_forecast(ward_id: int, request: ForecastRequest) -> ForecastResponse:
    """
    LSTM flood probability forecast for a ward.
    Input: 72 past hours → predict 6h, 12h, 24h, 48h, 72h flood probability.

    Implementation in Tier 2 (T2-F5).
    """
    raise HTTPException(
        status_code=501,
        detail="LSTM forecast model not yet loaded. Implementation in Tier 2.",
    )
