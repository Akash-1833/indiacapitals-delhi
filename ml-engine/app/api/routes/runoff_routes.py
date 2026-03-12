"""
JalDrishti ML Engine — Runoff Calculation Routes (Stub)
"""

from fastapi import APIRouter, HTTPException

from app.validation.input_validator import RunoffRequest, RunoffResponse

router = APIRouter(prefix="/predict", tags=["Runoff Calculation"])


@router.post("/runoff", response_model=RunoffResponse)
async def calculate_runoff(request: RunoffRequest) -> RunoffResponse:
    """
    SCS-CN rainfall-runoff calculation with AMC adjustment.
    Q = (P - Ia)² / (P - Ia + S), where S = (25400/CN) - 254, Ia = 0.2 × S

    Implementation in Tier 2 (T2-F2).
    """
    raise HTTPException(
        status_code=501,
        detail="SCS-CN runoff calculation not yet implemented. Implementation in Tier 2.",
    )
