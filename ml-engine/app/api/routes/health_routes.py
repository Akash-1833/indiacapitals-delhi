"""
JalDrishti ML Engine — Health Routes
"""

from fastapi import APIRouter

from app.config import settings
from app.validation.input_validator import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(
        status="ok",
        service="jaldrishti-ml-engine",
        version=settings.app_version,
        models_loaded={
            "hotspot_ensemble": False,  # Will be True after Tier 2
            "flood_lstm": False,
            "readiness_ahp": False,
        },
    )
