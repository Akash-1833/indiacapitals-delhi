"""
JalDrishti ML Engine — Readiness Score Routes (Stub)
"""

from fastapi import APIRouter, HTTPException

from app.validation.input_validator import (
    ReadinessScoreRequest,
    ReadinessScoreResponse,
)

router = APIRouter(prefix="/score", tags=["Readiness Score"])


@router.post("/readiness", response_model=ReadinessScoreResponse)
async def calculate_readiness(request: ReadinessScoreRequest) -> ReadinessScoreResponse:
    """
    Calculate AHP-MCDM readiness score for a ward.
    Validates Consistency Ratio < 0.10.
    Missing factors use city-wide median (never zero).

    Implementation in Tier 2 (T2-F3).
    """
    raise HTTPException(
        status_code=501,
        detail="Readiness score engine not yet implemented. Implementation in Tier 2.",
    )
