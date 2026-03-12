package com.tatva.audit.service.impl;

import com.tatva.audit.model.AuditLog;
import com.tatva.audit.repository.AuditLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

/**
 * Tests for T5-F28 (Analyst Anomaly Detection) and T5-F29 (Entity Rollback).
 */
@ExtendWith(MockitoExtension.class)
class AuditServiceImplT5Test {

    @Mock
    private AuditLogRepository repository;

    @InjectMocks
    private AuditServiceImpl service;

    private UUID testUserId;

    @BeforeEach
    void setUp() {
        testUserId = UUID.randomUUID();
    }

    // ── T5-F28: Anomaly Detection ──

    @Test
    @DisplayName("T5-F28: User below threshold should not be flagged")
    void checkUserAnomalies_belowThreshold() {
        when(repository.countModificationsByUserSince(eq(testUserId), any(Instant.class)))
                .thenReturn(10L);

        Map<String, Object> report = service.checkUserAnomalies(testUserId, 50);

        assertEquals(testUserId.toString(), report.get("userId"));
        assertEquals(10L, report.get("modificationsInLastHour"));
        assertEquals(false, report.get("flagged"));
    }

    @Test
    @DisplayName("T5-F28: User at threshold should be flagged")
    void checkUserAnomalies_atThreshold() {
        when(repository.countModificationsByUserSince(eq(testUserId), any(Instant.class)))
                .thenReturn(50L);

        Map<String, Object> report = service.checkUserAnomalies(testUserId, 50);

        assertEquals(true, report.get("flagged"));
        assertEquals(50L, report.get("modificationsInLastHour"));
    }

    @Test
    @DisplayName("T5-F28: User above threshold should be flagged")
    void checkUserAnomalies_aboveThreshold() {
        when(repository.countModificationsByUserSince(eq(testUserId), any(Instant.class)))
                .thenReturn(75L);

        Map<String, Object> report = service.checkUserAnomalies(testUserId, 50);

        assertEquals(true, report.get("flagged"));
    }

    @Test
    @DisplayName("T5-F28: Find all anomalous users")
    void findAnomalousUsers_returnsResults() {
        UUID user1 = UUID.randomUUID();
        UUID user2 = UUID.randomUUID();
        when(repository.findUsersExceedingModificationThreshold(any(Instant.class), eq(50L)))
                .thenReturn(List.of(
                        new Object[]{user1, 75L},
                        new Object[]{user2, 60L}
                ));

        List<Map<String, Object>> reports = service.findAnomalousUsers(50);

        assertEquals(2, reports.size());
        assertEquals(user1.toString(), reports.get(0).get("userId"));
        assertEquals(75L, reports.get(0).get("modificationsInLastHour"));
        assertEquals(true, reports.get(0).get("flagged"));
    }

    @Test
    @DisplayName("T5-F28: No anomalous users returns empty list")
    void findAnomalousUsers_empty() {
        when(repository.findUsersExceedingModificationThreshold(any(Instant.class), eq(50L)))
                .thenReturn(List.of());

        List<Map<String, Object>> reports = service.findAnomalousUsers(50);

        assertTrue(reports.isEmpty());
    }

    // ── T5-F29: Entity Rollback ──

    @Test
    @DisplayName("T5-F29: Get rollback data returns old_value")
    void getEntityRollbackData_found() {
        AuditLog log = new AuditLog();
        log.setOldValue("{\"canonicalName\": \"India\", \"domain\": \"geopolitics\"}");
        when(repository.findLatestWithOldValue("entity-123"))
                .thenReturn(Optional.of(log));

        String result = service.getEntityRollbackData("entity-123");

        assertNotNull(result);
        assertTrue(result.contains("India"));
    }

    @Test
    @DisplayName("T5-F29: Get rollback data returns null when not found")
    void getEntityRollbackData_notFound() {
        when(repository.findLatestWithOldValue("unknown-entity"))
                .thenReturn(Optional.empty());

        String result = service.getEntityRollbackData("unknown-entity");

        assertNull(result);
    }
}
