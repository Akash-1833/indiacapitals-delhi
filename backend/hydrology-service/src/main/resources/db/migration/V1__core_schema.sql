-- =============================================================================
-- V1__core_schema.sql
-- JalDrishti — Core Database Schema
-- Tables: wards, flood_hotspots, drainage_network, sensors, sensor_readings,
--         rainfall_data, citizen_reports, readiness_scores, flood_events,
--         audit_log, evacuation_routes, alert_history
-- =============================================================================

-- Ensure extensions are available
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. WARDS — Ward boundary polygons
-- ============================================
CREATE TABLE wards (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    ward_number     VARCHAR(20) NOT NULL UNIQUE,
    zone            VARCHAR(100),
    geometry        GEOMETRY(MULTIPOLYGON, 4326) NOT NULL,
    population      INTEGER,
    area_sq_km      DOUBLE PRECISION,
    soil_group      VARCHAR(5),           -- USDA hydrologic soil group: A/B/C/D
    land_use        VARCHAR(50),          -- residential, commercial, industrial, mixed, open
    impervious_pct  DOUBLE PRECISION,     -- % impervious surface (0-100)
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_wards_geom ON wards USING GIST(geometry);
CREATE INDEX idx_wards_zone ON wards(zone);
CREATE INDEX idx_wards_ward_number ON wards(ward_number);

-- ============================================
-- 2. FLOOD HOTSPOTS — ML-detected flood-prone points
-- ============================================
CREATE TABLE flood_hotspots (
    id              BIGSERIAL PRIMARY KEY,
    ward_id         BIGINT NOT NULL REFERENCES wards(id),
    geometry        GEOMETRY(POINT, 4326) NOT NULL,
    risk_score      DOUBLE PRECISION NOT NULL CHECK (risk_score >= 0 AND risk_score <= 1),
    confidence      DOUBLE PRECISION NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
    risk_grade      VARCHAR(1) NOT NULL CHECK (risk_grade IN ('A', 'B', 'C', 'D', 'F')),
    features        JSONB NOT NULL DEFAULT '{}'::JSONB,   -- elevation, slope, TWI, etc.
    shap_values     JSONB DEFAULT '{}'::JSONB,            -- SHAP explainability data
    model_version   VARCHAR(50),
    detected_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hotspots_geom ON flood_hotspots USING GIST(geometry);
CREATE INDEX idx_hotspots_ward ON flood_hotspots(ward_id);
CREATE INDEX idx_hotspots_risk ON flood_hotspots(risk_score DESC);
CREATE INDEX idx_hotspots_features ON flood_hotspots USING GIN(features);

-- ============================================
-- 3. DRAINAGE NETWORK — Drainage lines with capacity
-- ============================================
CREATE TABLE drainage_network (
    id              BIGSERIAL PRIMARY KEY,
    ward_id         BIGINT NOT NULL REFERENCES wards(id),
    geometry        GEOMETRY(MULTILINESTRING, 4326) NOT NULL,
    drain_type      VARCHAR(50) NOT NULL,    -- storm_drain, nala, canal, culvert
    capacity_lps    DOUBLE PRECISION,        -- capacity in liters per second
    current_load_pct DOUBLE PRECISION,       -- current load percentage (0-100)
    condition       VARCHAR(20) NOT NULL DEFAULT 'unknown'
                    CHECK (condition IN ('good', 'fair', 'poor', 'blocked', 'unknown')),
    last_maintained TIMESTAMPTZ,
    length_m        DOUBLE PRECISION,        -- length in meters
    diameter_mm     DOUBLE PRECISION,        -- pipe diameter in mm
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_drainage_geom ON drainage_network USING GIST(geometry);
CREATE INDEX idx_drainage_ward ON drainage_network(ward_id);
CREATE INDEX idx_drainage_condition ON drainage_network(condition);

-- ============================================
-- 4. SENSORS — IoT sensor locations
-- ============================================
CREATE TABLE sensors (
    id              BIGSERIAL PRIMARY KEY,
    sensor_code     VARCHAR(50) NOT NULL UNIQUE,
    ward_id         BIGINT REFERENCES wards(id),
    geometry        GEOMETRY(POINT, 4326) NOT NULL,
    sensor_type     VARCHAR(50) NOT NULL,    -- water_level, rainfall, flow_rate
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'inactive', 'maintenance', 'submerged')),
    installed_at    TIMESTAMPTZ,
    last_reading_at TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sensors_geom ON sensors USING GIST(geometry);
CREATE INDEX idx_sensors_ward ON sensors(ward_id);
CREATE INDEX idx_sensors_status ON sensors(status);

-- ============================================
-- 5. SENSOR READINGS — Time-series IoT data (TimescaleDB hypertable)
-- ============================================
CREATE TABLE sensor_readings (
    time            TIMESTAMPTZ NOT NULL,
    sensor_id       BIGINT NOT NULL REFERENCES sensors(id),
    water_level_mm  DOUBLE PRECISION,
    flow_rate_lps   DOUBLE PRECISION,
    battery_pct     DOUBLE PRECISION,
    is_anomaly      BOOLEAN NOT NULL DEFAULT FALSE
);

-- Convert to TimescaleDB hypertable with 1-day chunks
SELECT create_hypertable('sensor_readings', 'time', chunk_time_interval => INTERVAL '1 day');

CREATE INDEX idx_sensor_readings_sensor ON sensor_readings(sensor_id, time DESC);

-- ============================================
-- 6. RAINFALL DATA — Time-series rainfall (TimescaleDB hypertable)
-- ============================================
CREATE TABLE rainfall_data (
    time            TIMESTAMPTZ NOT NULL,
    station_id      VARCHAR(50) NOT NULL,
    rainfall_mm     DOUBLE PRECISION NOT NULL CHECK (rainfall_mm >= 0 AND rainfall_mm <= 1000),
    temperature_c   DOUBLE PRECISION,
    humidity_pct    DOUBLE PRECISION,
    wind_speed_kmh  DOUBLE PRECISION,
    geometry        GEOMETRY(POINT, 4326)
);

-- Convert to TimescaleDB hypertable with 1-day chunks
SELECT create_hypertable('rainfall_data', 'time', chunk_time_interval => INTERVAL '1 day');

CREATE INDEX idx_rainfall_station ON rainfall_data(station_id, time DESC);
CREATE INDEX idx_rainfall_geom ON rainfall_data USING GIST(geometry);

-- ============================================
-- 7. CITIZEN REPORTS — Flood reports from citizens
-- ============================================
CREATE TABLE citizen_reports (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ward_id         BIGINT REFERENCES wards(id),
    geometry        GEOMETRY(POINT, 4326) NOT NULL,
    severity        VARCHAR(20) NOT NULL
                    CHECK (severity IN ('low', 'moderate', 'severe', 'critical')),
    water_depth     VARCHAR(20)
                    CHECK (water_depth IN ('ankle', 'knee', 'waist', 'chest', 'above_head')),
    description     TEXT,
    photo_url       VARCHAR(512),
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'verified', 'resolved', 'rejected', 'duplicate')),
    device_id       VARCHAR(100),         -- for rate limiting (max 3/hour/device)
    cluster_id      UUID,                 -- for report clustering (200m/30min)
    is_near_boundary BOOLEAN DEFAULT FALSE, -- GPS within 100m of ward boundary
    synced_offline  BOOLEAN DEFAULT FALSE,  -- submitted in offline mode
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reports_geom ON citizen_reports USING GIST(geometry);
CREATE INDEX idx_reports_ward ON citizen_reports(ward_id);
CREATE INDEX idx_reports_status ON citizen_reports(status);
CREATE INDEX idx_reports_device ON citizen_reports(device_id, created_at DESC);
CREATE INDEX idx_reports_cluster ON citizen_reports(cluster_id);

-- ============================================
-- 8. READINESS SCORES — AHP-MCDM ward readiness scores
-- ============================================
CREATE TABLE readiness_scores (
    id              BIGSERIAL PRIMARY KEY,
    ward_id         BIGINT NOT NULL REFERENCES wards(id),
    score           DOUBLE PRECISION NOT NULL CHECK (score >= 0 AND score <= 100),
    grade           VARCHAR(1) NOT NULL CHECK (grade IN ('A', 'B', 'C', 'D', 'F')),
    breakdown       JSONB NOT NULL DEFAULT '{}'::JSONB,     -- per-factor scores
    ahp_cr          DOUBLE PRECISION,                       -- AHP Consistency Ratio (must be < 0.10)
    weights         JSONB,                                  -- factor weights used
    is_override     BOOLEAN NOT NULL DEFAULT FALSE,         -- manual override flag
    override_by     VARCHAR(255),                           -- officer who overrode
    override_reason TEXT,                                   -- justification for override
    version         INTEGER NOT NULL DEFAULT 1,
    calculated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_readiness_ward ON readiness_scores(ward_id, calculated_at DESC);
CREATE INDEX idx_readiness_score ON readiness_scores(score);
CREATE INDEX idx_readiness_override ON readiness_scores(is_override) WHERE is_override = TRUE;

-- ============================================
-- 9. FLOOD EVENTS — Historical + active flood events
-- ============================================
CREATE TABLE flood_events (
    id              BIGSERIAL PRIMARY KEY,
    ward_id         BIGINT NOT NULL REFERENCES wards(id),
    geometry        GEOMETRY(MULTIPOLYGON, 4326),
    severity        VARCHAR(20) NOT NULL
                    CHECK (severity IN ('minor', 'moderate', 'major', 'catastrophic')),
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ,
    max_depth_mm    INTEGER,
    cause           VARCHAR(100),         -- heavy_rain, drain_overflow, river_flood, storm_surge
    affected_pop    INTEGER,
    damage_est_inr  BIGINT,               -- estimated damage in INR
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'receding', 'resolved', 'archived')),
    source          VARCHAR(50),          -- sensor, citizen_report, satellite, manual
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_flood_events_geom ON flood_events USING GIST(geometry);
CREATE INDEX idx_flood_events_ward ON flood_events(ward_id);
CREATE INDEX idx_flood_events_status ON flood_events(status);
CREATE INDEX idx_flood_events_time ON flood_events(start_time DESC);

-- ============================================
-- 10. AUDIT LOG — Immutable admin action log (gov audit + RTI compliance)
-- ============================================
CREATE TABLE audit_log (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         VARCHAR(255) NOT NULL,
    user_role       VARCHAR(50),
    action          VARCHAR(100) NOT NULL,     -- SCORE_OVERRIDE, ALERT_TRIGGER, RESOURCE_DEPLOY, etc.
    entity_type     VARCHAR(100) NOT NULL,     -- ward, hotspot, alert, drainage, readiness_score
    entity_id       VARCHAR(255),
    old_value       JSONB,
    new_value       JSONB,
    justification   TEXT,
    ip_address      VARCHAR(45),
    is_override     BOOLEAN DEFAULT FALSE,     -- flagged for MANUAL OVERRIDE
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit log is append-only — no UPDATE or DELETE allowed
CREATE INDEX idx_audit_user ON audit_log(user_id, created_at DESC);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_action ON audit_log(action, created_at DESC);
CREATE INDEX idx_audit_override ON audit_log(is_override) WHERE is_override = TRUE;

-- ============================================
-- 11. EVACUATION ROUTES — Pre-computed safe routes
-- ============================================
CREATE TABLE evacuation_routes (
    id              BIGSERIAL PRIMARY KEY,
    ward_id         BIGINT NOT NULL REFERENCES wards(id),
    geometry        GEOMETRY(MULTILINESTRING, 4326) NOT NULL,
    destination     VARCHAR(255) NOT NULL,    -- safe zone name
    destination_type VARCHAR(50),             -- shelter, hospital, high_ground, relief_camp
    distance_km     DOUBLE PRECISION,
    estimated_time_min INTEGER,
    is_accessible   BOOLEAN DEFAULT TRUE,     -- PWD accessible
    status          VARCHAR(20) DEFAULT 'active'
                    CHECK (status IN ('active', 'flooded', 'blocked', 'archived')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_evacuation_geom ON evacuation_routes USING GIST(geometry);
CREATE INDEX idx_evacuation_ward ON evacuation_routes(ward_id);

-- ============================================
-- 12. ALERT HISTORY — All alerts sent
-- ============================================
CREATE TABLE alert_history (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ward_id         BIGINT REFERENCES wards(id),
    severity        VARCHAR(20) NOT NULL
                    CHECK (severity IN ('green', 'yellow', 'orange', 'red')),
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    advisory        TEXT,
    channel         VARCHAR(20) NOT NULL      -- push, sms, email, websocket, ussd
                    CHECK (channel IN ('push', 'sms', 'email', 'websocket', 'ussd')),
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed')),
    authorized_by   VARCHAR(255),
    second_auth_by  VARCHAR(255),             -- for dual-authorization on city-wide alerts
    is_citywide     BOOLEAN DEFAULT FALSE,
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alerts_ward ON alert_history(ward_id, created_at DESC);
CREATE INDEX idx_alerts_severity ON alert_history(severity);
CREATE INDEX idx_alerts_citywide ON alert_history(is_citywide) WHERE is_citywide = TRUE;

-- ============================================
-- COMMENTS for documentation
-- ============================================
COMMENT ON TABLE wards IS 'Ward boundary polygons with demographic and soil data';
COMMENT ON TABLE flood_hotspots IS 'ML-detected flood-prone points with SHAP explanations';
COMMENT ON TABLE drainage_network IS 'Drainage infrastructure lines with capacity and condition';
COMMENT ON TABLE sensors IS 'IoT sensor locations and status';
COMMENT ON TABLE sensor_readings IS 'TimescaleDB hypertable: time-series IoT sensor readings';
COMMENT ON TABLE rainfall_data IS 'TimescaleDB hypertable: time-series rainfall observations';
COMMENT ON TABLE citizen_reports IS 'Citizen flood reports with clustering and rate limiting support';
COMMENT ON TABLE readiness_scores IS 'AHP-MCDM readiness scores with override audit trail';
COMMENT ON TABLE flood_events IS 'Historical and active flood events';
COMMENT ON TABLE audit_log IS 'Immutable admin action log for RTI compliance and gov audit';
COMMENT ON TABLE evacuation_routes IS 'Pre-computed evacuation routes to safe zones';
COMMENT ON TABLE alert_history IS 'All flood alerts with dual-authorization tracking';
