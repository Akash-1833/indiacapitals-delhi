"""
JalDrishti ML Engine — Pydantic Input Validators

Strict validation for all ML API inputs.
Rejects NaN, Infinity, negative physical quantities, and out-of-range values.
"""

from pydantic import BaseModel, Field, field_validator
import math
from typing import Optional


class HotspotPredictionRequest(BaseModel):
    """Input for hotspot detection model."""

    elevation_m: float = Field(..., description="Elevation in meters (from DEM)")
    slope_deg: float = Field(..., ge=0, le=90, description="Slope in degrees")
    aspect_deg: float = Field(..., ge=0, le=360, description="Aspect (compass direction)")
    flow_accumulation: float = Field(..., ge=0, description="D8/D-Inf flow accumulation")
    twi: float = Field(..., description="Topographic Wetness Index")
    distance_to_drain_m: float = Field(..., ge=0, description="Distance to nearest drain (m)")
    drainage_capacity_lps: float = Field(..., gt=0, description="Nearest drain capacity (liters/sec)")
    historical_flood_count: int = Field(..., ge=0, description="Flood events in last 20 years")
    soil_permeability: float = Field(..., ge=0, le=1, description="Soil permeability (0=impermeable, 1=fully permeable)")
    impervious_surface_pct: float = Field(..., ge=0, le=100, description="Impervious surface percentage")
    land_use: str = Field(..., description="Land use class")
    distance_to_water_m: float = Field(..., ge=0, description="Distance to nearest water body (m)")

    @field_validator("*", mode="before")
    @classmethod
    def reject_nan_infinity(cls, v: object) -> object:
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            raise ValueError("NaN and Infinity values are not allowed")
        return v

    @field_validator("elevation_m")
    @classmethod
    def validate_elevation(cls, v: float) -> float:
        if v < -50 or v > 9000:
            raise ValueError("Elevation must be between -50m and 9000m")
        return v

    @field_validator("land_use")
    @classmethod
    def validate_land_use(cls, v: str) -> str:
        allowed = {"residential", "commercial", "industrial", "mixed", "open", "agricultural", "water"}
        if v.lower() not in allowed:
            raise ValueError(f"land_use must be one of: {allowed}")
        return v.lower()


class RunoffRequest(BaseModel):
    """Input for SCS-CN rainfall-runoff calculation."""

    rainfall_mm: float = Field(..., description="Rainfall in mm")
    curve_number: float = Field(..., ge=1, le=100, description="SCS Curve Number")
    antecedent_rainfall_5day_mm: float = Field(0, ge=0, description="5-day antecedent rainfall (mm)")
    area_sq_km: Optional[float] = Field(None, gt=0, description="Catchment area in sq km")

    @field_validator("*", mode="before")
    @classmethod
    def reject_nan_infinity(cls, v: object) -> object:
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            raise ValueError("NaN and Infinity values are not allowed")
        return v

    @field_validator("rainfall_mm")
    @classmethod
    def validate_rainfall(cls, v: float) -> float:
        if v < 0:
            raise ValueError("Rainfall cannot be negative")
        if v > 1000:
            raise ValueError("Rainfall cannot exceed 1000mm")
        return v


class ForecastRequest(BaseModel):
    """Input for LSTM flood forecast."""

    ward_id: int = Field(..., gt=0, description="Ward ID")
    horizon_hours: list[int] = Field(
        default=[6, 12, 24, 48, 72],
        description="Forecast horizons in hours"
    )

    @field_validator("horizon_hours")
    @classmethod
    def validate_horizons(cls, v: list[int]) -> list[int]:
        for h in v:
            if h < 1 or h > 168:
                raise ValueError(f"Horizon must be 1-168 hours, got {h}")
        return v


class ReadinessScoreRequest(BaseModel):
    """Input for AHP-MCDM readiness score calculation."""

    ward_id: int = Field(..., gt=0, description="Ward ID")
    drainage_health_pct: Optional[float] = Field(None, ge=0, le=100)
    pump_availability_pct: Optional[float] = Field(None, ge=0, le=100)
    sensor_coverage_pct: Optional[float] = Field(None, ge=0, le=100)
    historical_response_min: Optional[float] = Field(None, ge=0)
    evacuation_route_count: Optional[int] = Field(None, ge=0)
    community_preparedness_score: Optional[float] = Field(None, ge=0, le=100)
    infrastructure_age_years: Optional[float] = Field(None, ge=0)
    flood_barrier_coverage_pct: Optional[float] = Field(None, ge=0, le=100)

    @field_validator("*", mode="before")
    @classmethod
    def reject_nan_infinity(cls, v: object) -> object:
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            raise ValueError("NaN and Infinity values are not allowed")
        return v


# ========== Response Models ==========

class HotspotPredictionResponse(BaseModel):
    """Output from hotspot detection model."""

    risk_score: float
    confidence: float
    risk_grade: str
    is_low_confidence: bool
    shap_values: dict[str, float]
    top_features: list[dict[str, object]]


class RunoffResponse(BaseModel):
    """Output from SCS-CN calculation."""

    runoff_mm: float
    runoff_volume_m3: Optional[float] = None
    curve_number_adjusted: float
    amc_class: str
    initial_abstraction_mm: float
    potential_retention_mm: float


class ForecastResponse(BaseModel):
    """Output from LSTM flood forecast."""

    ward_id: int
    forecasts: list[dict[str, object]]
    confidence: float
    is_low_confidence: bool
    model_version: str


class ReadinessScoreResponse(BaseModel):
    """Output from AHP-MCDM readiness score."""

    ward_id: int
    score: float
    grade: str
    breakdown: dict[str, float]
    ahp_cr: float
    weights: dict[str, float]
    missing_factors: list[str]


class HealthResponse(BaseModel):
    """Health check response."""

    status: str
    service: str
    version: str
    models_loaded: dict[str, bool]
