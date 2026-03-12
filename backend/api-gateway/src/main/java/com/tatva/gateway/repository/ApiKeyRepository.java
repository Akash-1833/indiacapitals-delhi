package com.tatva.gateway.repository;

import com.tatva.gateway.model.ApiKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for API key management (T5-F9).
 */
@Repository
public interface ApiKeyRepository extends JpaRepository<ApiKey, UUID> {

    Optional<ApiKey> findByKeyHashAndIsActiveTrue(String keyHash);

    List<ApiKey> findByUserIdAndIsActiveTrue(UUID userId);

    List<ApiKey> findByIsActiveTrueAndExpiresAtBefore(OffsetDateTime now);

    long countByUserIdAndIsActiveTrue(UUID userId);
}
