"""
JalDrishti ML Engine — Tests for Health + Input Validation
"""

import math

import pytest
from fastapi.testclient import TestClient

from app.api.main import app
from app.validation.input_validator import (
    HotspotPredictionRequest,
    RunoffRequest,
    ForecastRequest,
    ReadinessScoreRequest,
)

client = TestClient(app)


# ==================== Health Endpoint ====================

class TestHealth:
    def test_health_returns_ok(self) -> None:
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert data["service"] == "jaldrishti-ml-engine"
        assert "models_loaded" in data

    def test_health_shows_model_status(self) -> None:
        response = client.get("/health")
        models = response.json()["models_loaded"]
        assert "hotspot_ensemble" in models
        assert "flood_lstm" in models
        assert "readiness_ahp" in models


# ==================== Input Validation ====================

class TestRunoffValidation:
    """SCS-CN input validation tests."""

    def test_rejects_negative_rainfall(self) -> None:
        with pytest.raises(ValueError, match="Rainfall cannot be negative"):
            RunoffRequest(rainfall_mm=-50, curve_number=90)

    def test_rejects_excessive_rainfall(self) -> None:
        with pytest.raises(ValueError, match="Rainfall cannot exceed 1000mm"):
            RunoffRequest(rainfall_mm=999999, curve_number=90)

    def test_rejects_nan_rainfall(self) -> None:
        with pytest.raises(ValueError, match="NaN and Infinity"):
            RunoffRequest(rainfall_mm=float("nan"), curve_number=90)

    def test_rejects_infinity_rainfall(self) -> None:
        with pytest.raises(ValueError, match="NaN and Infinity"):
            RunoffRequest(rainfall_mm=float("inf"), curve_number=90)

    def test_accepts_valid_rainfall(self) -> None:
        req = RunoffRequest(rainfall_mm=100, curve_number=90)
        assert req.rainfall_mm == 100
        assert req.curve_number == 90

    def test_accepts_zero_rainfall(self) -> None:
        req = RunoffRequest(rainfall_mm=0, curve_number=40)
        assert req.rainfall_mm == 0

    def test_rejects_cn_out_of_range(self) -> None:
        with pytest.raises(ValueError):
            RunoffRequest(rainfall_mm=50, curve_number=0)

        with pytest.raises(ValueError):
            RunoffRequest(rainfall_mm=50, curve_number=101)


class TestHotspotValidation:
    """Hotspot prediction input validation tests."""

    def test_rejects_elevation_too_high(self) -> None:
        with pytest.raises(ValueError, match="Elevation must be between"):
            HotspotPredictionRequest(
                elevation_m=10000,
                slope_deg=5,
                aspect_deg=180,
                flow_accumulation=100,
                twi=8.0,
                distance_to_drain_m=50,
                drainage_capacity_lps=10,
                historical_flood_count=3,
                soil_permeability=0.3,
                impervious_surface_pct=60,
                land_use="residential",
                distance_to_water_m=500,
            )

    def test_rejects_invalid_land_use(self) -> None:
        with pytest.raises(ValueError, match="land_use must be one of"):
            HotspotPredictionRequest(
                elevation_m=10,
                slope_deg=5,
                aspect_deg=180,
                flow_accumulation=100,
                twi=8.0,
                distance_to_drain_m=50,
                drainage_capacity_lps=10,
                historical_flood_count=3,
                soil_permeability=0.3,
                impervious_surface_pct=60,
                land_use="martian_colony",
                distance_to_water_m=500,
            )

    def test_accepts_valid_input(self) -> None:
        req = HotspotPredictionRequest(
            elevation_m=10,
            slope_deg=5,
            aspect_deg=180,
            flow_accumulation=100,
            twi=8.0,
            distance_to_drain_m=50,
            drainage_capacity_lps=10,
            historical_flood_count=3,
            soil_permeability=0.3,
            impervious_surface_pct=60,
            land_use="residential",
            distance_to_water_m=500,
        )
        assert req.land_use == "residential"
        assert req.elevation_m == 10
        assert req.slope_deg == 5

    def test_rejects_nan_in_hotspot(self) -> None:
        with pytest.raises(ValueError, match="NaN and Infinity"):
            HotspotPredictionRequest(
                elevation_m=float("nan"),
                slope_deg=5,
                aspect_deg=180,
                flow_accumulation=100,
                twi=8.0,
                distance_to_drain_m=50,
                drainage_capacity_lps=10,
                historical_flood_count=3,
                soil_permeability=0.3,
                impervious_surface_pct=60,
                land_use="residential",
                distance_to_water_m=500,
            )


class TestForecastValidation:
    """LSTM forecast input validation tests."""

    def test_rejects_invalid_horizon(self) -> None:
        with pytest.raises(ValueError):
            ForecastRequest(ward_id=1, horizon_hours=[0])

    def test_rejects_too_long_horizon(self) -> None:
        with pytest.raises(ValueError):
            ForecastRequest(ward_id=1, horizon_hours=[200])

    def test_accepts_valid_horizons(self) -> None:
        req = ForecastRequest(ward_id=1, horizon_hours=[6, 12, 24, 48, 72])
        assert len(req.horizon_hours) == 5

    def test_rejects_zero_ward_id(self) -> None:
        with pytest.raises(ValueError):
            ForecastRequest(ward_id=0)


class TestReadinessValidation:
    """AHP-MCDM readiness score input validation tests."""

    def test_accepts_partial_input(self) -> None:
        """Missing factors should be acceptable (filled with city median later)."""
        req = ReadinessScoreRequest(ward_id=42, drainage_health_pct=75.0)
        assert req.ward_id == 42
        assert req.drainage_health_pct == 75.0
        assert req.pump_availability_pct is None

    def test_rejects_out_of_range_pct(self) -> None:
        with pytest.raises(ValueError):
            ReadinessScoreRequest(ward_id=1, drainage_health_pct=150)


# ==================== API Endpoint Stubs ====================

class TestStubEndpoints:
    """Stub endpoints should return 501 (Not Implemented)."""

    def test_hotspot_stub_returns_501(self) -> None:
        response = client.post("/predict/hotspots", json={
            "elevation_m": 10, "slope_deg": 5, "aspect_deg": 180,
            "flow_accumulation": 100, "twi": 8.0, "distance_to_drain_m": 50,
            "drainage_capacity_lps": 10, "historical_flood_count": 3,
            "soil_permeability": 0.3, "impervious_surface_pct": 60,
            "land_use": "residential", "distance_to_water_m": 500,
        })
        assert response.status_code == 501

    def test_runoff_stub_returns_501(self) -> None:
        response = client.post("/predict/runoff", json={
            "rainfall_mm": 100, "curve_number": 90,
        })
        assert response.status_code == 501

    def test_forecast_stub_returns_501(self) -> None:
        response = client.post("/predict/forecast/1", json={
            "ward_id": 1, "horizon_hours": [6, 12, 24],
        })
        assert response.status_code == 501

    def test_readiness_stub_returns_501(self) -> None:
        response = client.post("/score/readiness", json={
            "ward_id": 1,
        })
        assert response.status_code == 501

    def test_runoff_rejects_negative_rainfall_via_api(self) -> None:
        response = client.post("/predict/runoff", json={
            "rainfall_mm": -50, "curve_number": 90,
        })
        assert response.status_code == 422  # Validation error

    def test_runoff_rejects_extreme_rainfall_via_api(self) -> None:
        response = client.post("/predict/runoff", json={
            "rainfall_mm": 999999, "curve_number": 90,
        })
        assert response.status_code == 422
