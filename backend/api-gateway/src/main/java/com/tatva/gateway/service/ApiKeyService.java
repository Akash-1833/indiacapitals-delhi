package com.tatva.gateway.service;

import com.tatva.gateway.model.ApiKey;
import com.tatva.gateway.repository.ApiKeyRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.*;

/**
 * API key management service with 90-day rotation enforcement (T5-F9).
 * <p>
 * Keys are stored as SHA-256 hashes. The plaintext key is only returned
 * at creation time and never stored.
 * </p>
 */
@Service
@Transactional(readOnly = true)
public class ApiKeyService {

    private static final Logger log = LoggerFactory.getLogger(ApiKeyService.class);
    private static final int KEY_LENGTH = 48;
    private static final int KEY_PREFIX_LENGTH = 8;
    private static final int MAX_ACTIVE_KEYS_PER_USER = 5;
    private static final long ROTATION_PERIOD_DAYS = 90;

    private final ApiKeyRepository repository;
    private final SecureRandom secureRandom = new SecureRandom();

    public ApiKeyService(ApiKeyRepository repository) {
        this.repository = repository;
    }

    /**
     * Generate a new API key for a user.
     *
     * @return map containing the plaintext key (one-time display) and key metadata
     */
    @Transactional
    public Map<String, Object> createApiKey(UUID userId, String name) {
        // Enforce max active keys per user
        long activeCount = repository.countByUserIdAndIsActiveTrue(userId);
        if (activeCount >= MAX_ACTIVE_KEYS_PER_USER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Maximum active keys (" + MAX_ACTIVE_KEYS_PER_USER + ") reached. Revoke an existing key first.");
        }

        String rawKey = generateRawKey();
        String prefix = rawKey.substring(0, KEY_PREFIX_LENGTH);
        String hash = sha256(rawKey);

        ApiKey apiKey = new ApiKey();
        apiKey.setUserId(userId);
        apiKey.setKeyHash(hash);
        apiKey.setKeyPrefix(prefix);
        apiKey.setName(name);
        apiKey.setActive(true);
        apiKey.setExpiresAt(OffsetDateTime.now().plusDays(ROTATION_PERIOD_DAYS));

        ApiKey saved = repository.save(apiKey);
        log.info("API key created: id={}, user={}, prefix={}..., expires={}",
                saved.getId(), userId, prefix, saved.getExpiresAt());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", saved.getId());
        result.put("key", rawKey); // Only returned ONCE
        result.put("prefix", prefix);
        result.put("name", name);
        result.put("expiresAt", saved.getExpiresAt().toString());
        result.put("message", "Store this key securely — it will not be shown again.");
        return result;
    }

    /**
     * Rotate an existing key — deactivates old key, creates new one.
     */
    @Transactional
    public Map<String, Object> rotateApiKey(UUID keyId, UUID userId) {
        ApiKey oldKey = repository.findById(keyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Key not found"));

        if (!oldKey.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Key does not belong to user");
        }

        // Deactivate old key
        oldKey.setActive(false);
        repository.save(oldKey);

        // Create new key with reference to old
        String rawKey = generateRawKey();
        String prefix = rawKey.substring(0, KEY_PREFIX_LENGTH);

        ApiKey newKey = new ApiKey();
        newKey.setUserId(userId);
        newKey.setKeyHash(sha256(rawKey));
        newKey.setKeyPrefix(prefix);
        newKey.setName(oldKey.getName() + " (rotated)");
        newKey.setActive(true);
        newKey.setRateLimitRpm(oldKey.getRateLimitRpm());
        newKey.setExpiresAt(OffsetDateTime.now().plusDays(ROTATION_PERIOD_DAYS));
        newKey.setRotatedFrom(oldKey.getId());

        ApiKey saved = repository.save(newKey);
        log.info("API key rotated: old={}, new={}, user={}", keyId, saved.getId(), userId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", saved.getId());
        result.put("key", rawKey);
        result.put("prefix", prefix);
        result.put("expiresAt", saved.getExpiresAt().toString());
        result.put("rotatedFrom", keyId);
        result.put("message", "Old key has been deactivated. Store new key securely.");
        return result;
    }

    /**
     * Revoke (deactivate) a key.
     */
    @Transactional
    public void revokeApiKey(UUID keyId, UUID userId) {
        ApiKey key = repository.findById(keyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Key not found"));

        if (!key.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Key does not belong to user");
        }

        key.setActive(false);
        repository.save(key);
        log.info("API key revoked: id={}, user={}", keyId, userId);
    }

    /**
     * List all active keys for a user (showing only prefixes, not hashes).
     */
    public List<Map<String, Object>> listUserKeys(UUID userId) {
        return repository.findByUserIdAndIsActiveTrue(userId).stream()
                .map(k -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", k.getId());
                    m.put("prefix", k.getKeyPrefix() + "...");
                    m.put("name", k.getName());
                    m.put("expiresAt", k.getExpiresAt().toString());
                    m.put("daysUntilExpiry", k.daysUntilExpiry());
                    m.put("expired", k.isExpired());
                    m.put("rateLimitRpm", k.getRateLimitRpm());
                    return m;
                })
                .toList();
    }

    /**
     * Find and deactivate all expired keys.
     *
     * @return number of keys deactivated
     */
    @Transactional
    public int deactivateExpiredKeys() {
        List<ApiKey> expired = repository.findByIsActiveTrueAndExpiresAtBefore(OffsetDateTime.now());
        for (ApiKey key : expired) {
            key.setActive(false);
            repository.save(key);
            log.warn("API key expired and deactivated: id={}, user={}, expired={}",
                    key.getId(), key.getUserId(), key.getExpiresAt());
        }
        return expired.size();
    }

    // ── Private helpers ──

    private String generateRawKey() {
        byte[] bytes = new byte[KEY_LENGTH];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes());
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
