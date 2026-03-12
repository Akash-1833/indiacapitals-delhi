package com.tatva.audit.repository;

import com.tatva.audit.model.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for the append-only {@code audit_log} table.
 * Supports paginated, filterable queries for audit trail inspection.
 */
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    Page<AuditLog> findByAction(String action, Pageable pageable);

    Page<AuditLog> findByResourceType(String resourceType, Pageable pageable);

    Page<AuditLog> findByActionAndResourceType(String action, String resourceType, Pageable pageable);

    Page<AuditLog> findByResourceId(String resourceId, Pageable pageable);

    Page<AuditLog> findByUserId(UUID userId, Pageable pageable);

    /**
     * Count modifications by a user in a time window (T5-F28: analyst anomaly detection).
     * Actions counted: CREATE, UPDATE, DELETE (not READ).
     */
    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.userId = :userId "
            + "AND a.timestamp >= :since "
            + "AND a.action IN ('CREATE', 'UPDATE', 'DELETE')")
    long countModificationsByUserSince(@Param("userId") UUID userId, @Param("since") Instant since);

    /**
     * Find all users with excessive modifications in a time window (T5-F28).
     */
    @Query("SELECT a.userId, COUNT(a) FROM AuditLog a "
            + "WHERE a.timestamp >= :since "
            + "AND a.action IN ('CREATE', 'UPDATE', 'DELETE') "
            + "GROUP BY a.userId "
            + "HAVING COUNT(a) >= :threshold")
    List<Object[]> findUsersExceedingModificationThreshold(
            @Param("since") Instant since,
            @Param("threshold") long threshold);

    /**
     * Find the most recent audit entry for a given entity (T5-F29: rollback).
     * Returns the latest entry with old_value populated.
     */
    @Query("SELECT a FROM AuditLog a WHERE a.resourceId = :entityId "
            + "AND a.oldValue IS NOT NULL "
            + "ORDER BY a.timestamp DESC LIMIT 1")
    Optional<AuditLog> findLatestWithOldValue(@Param("entityId") String entityId);
}
