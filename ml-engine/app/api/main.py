"""
JalDrishti ML Engine — FastAPI Application
"""

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI

from app.config import settings
from app.api.routes import (
    health_routes,
    hotspot_routes,
    forecast_routes,
    readiness_routes,
    runoff_routes,
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan: load models at startup, cleanup at shutdown."""
    # Startup: Load ML models (implemented in Tier 2)
    print(f"🌊 {settings.app_name} v{settings.app_version} starting...")
    print(f"   Model directory: {settings.model_dir}")
    print(f"   Min hotspot count: {settings.min_hotspot_count}")
    print(f"   Low confidence threshold: {settings.low_confidence_threshold}")
    yield
    # Shutdown: Cleanup
    print(f"🌊 {settings.app_name} shutting down...")


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "ML engine for JalDrishti — Urban Flooding & Hydrology Engine. "
        "Hotspot detection, SCS-CN runoff, LSTM flood forecasting, "
        "AHP-MCDM readiness scoring with SHAP explainability."
    ),
    lifespan=lifespan,
)

# Register route modules
app.include_router(health_routes.router)
app.include_router(hotspot_routes.router)
app.include_router(forecast_routes.router)
app.include_router(readiness_routes.router)
app.include_router(runoff_routes.router)
