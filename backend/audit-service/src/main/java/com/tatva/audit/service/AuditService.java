package com.tatva.audit.service;

import com.tatva.audit.dto.AuditLogRequest;
import com.tatva.audit.dto.AuditLogResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service interface for the immutable audit trail.
 * Supports creation, querying, anomaly detection, and entity rollback.
 */
public interface AuditService {

    /**
     * Create a new append-only audit log entry.
     */
    AuditLogResponse createAuditLog(AuditLogRequest request);

    /**
     * Query audit logs with optional action and resourceType filters.
     */
    Page<AuditLogResponse> getAuditLogs(String action, String resourceType, Pageable pageable);

    /**
     * Get a single audit log entry by ID.
     */
    AuditLogResponse getAuditLogById(Long id);

    /**
     * Get all audit log entries for a specific entity (by resource ID).
     */
    Page<AuditLogResponse> getAuditLogsByEntityId(String entityId, Pageable pageable);

    /**
     * Get all audit log entries created by a specific user.
     */
    Page<AuditLogResponse> getAuditLogsByUserId(UUID userId, Pageable pageable);

    /**
     * Check if a user has exceeded the modification threshold (T5-F28).
     *
     * @param userId    the user to check
     * @param threshold max allowed modifications per hour
     * @return anomaly report with count and flagged status
     */
    Map<String, Object> checkUserAnomalies(UUID userId, long threshold);

    /**
     * Find all users exceeding modification thresholds (T5-F28).
     *
     * @param threshold max allowed modifications per hour
     * @return list of flagged user anomaly reports
     */
    List<Map<String, Object>> findAnomalousUsers(long threshold);

    /**
     * Get the last known state (old_value) for an entity from the audit log (T5-F29).
     *
     * @param entityId the entity to rollback
     * @return the old_value JSON string, or null if not found
     */
    String getEntityRollbackData(String entityId);
}
