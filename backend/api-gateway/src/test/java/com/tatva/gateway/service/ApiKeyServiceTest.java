package com.tatva.gateway.service;

import com.tatva.gateway.model.ApiKey;
import com.tatva.gateway.repository.ApiKeyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Tests for API Key Service (T5-F9).
 */
@ExtendWith(MockitoExtension.class)
class ApiKeyServiceTest {

    @Mock
    private ApiKeyRepository repository;

    @InjectMocks
    private ApiKeyService service;

    private UUID testUserId;

    @BeforeEach
    void setUp() {
        testUserId = UUID.randomUUID();
    }

    @Test
    @DisplayName("Create API key returns plaintext key")
    void createApiKey_success() {
        when(repository.countByUserIdAndIsActiveTrue(testUserId)).thenReturn(0L);
        when(repository.save(any(ApiKey.class))).thenAnswer(invocation -> {
            ApiKey key = invocation.getArgument(0);
            key.setId(UUID.randomUUID());
            return key;
        });

        Map<String, Object> result = service.createApiKey(testUserId, "test-key");

        assertNotNull(result.get("key"));
        assertNotNull(result.get("id"));
        assertEquals("test-key", result.get("name"));
        assertTrue(result.get("key").toString().length() > 20);
        verify(repository).save(any(ApiKey.class));
    }

    @Test
    @DisplayName("Create API key rejects when max keys reached")
    void createApiKey_maxKeysReached() {
        when(repository.countByUserIdAndIsActiveTrue(testUserId)).thenReturn(5L);

        assertThrows(ResponseStatusException.class,
                () -> service.createApiKey(testUserId, "extra-key"));
    }

    @Test
    @DisplayName("Rotate API key deactivates old and creates new")
    void rotateApiKey_success() {
        UUID oldKeyId = UUID.randomUUID();
        ApiKey oldKey = new ApiKey();
        oldKey.setId(oldKeyId);
        oldKey.setUserId(testUserId);
        oldKey.setName("old-key");
        oldKey.setRateLimitRpm(500);

        when(repository.findById(oldKeyId)).thenReturn(Optional.of(oldKey));
        when(repository.save(any(ApiKey.class))).thenAnswer(invocation -> {
            ApiKey key = invocation.getArgument(0);
            if (key.getId() == null) key.setId(UUID.randomUUID());
            return key;
        });

        Map<String, Object> result = service.rotateApiKey(oldKeyId, testUserId);

        assertNotNull(result.get("key"));
        assertEquals(oldKeyId, result.get("rotatedFrom"));
        assertFalse(oldKey.isActive());
        verify(repository, times(2)).save(any(ApiKey.class));
    }

    @Test
    @DisplayName("Rotate key fails if user doesn't own key")
    void rotateApiKey_wrongUser() {
        UUID keyId = UUID.randomUUID();
        ApiKey key = new ApiKey();
        key.setId(keyId);
        key.setUserId(UUID.randomUUID()); // Different user

        when(repository.findById(keyId)).thenReturn(Optional.of(key));

        assertThrows(ResponseStatusException.class,
                () -> service.rotateApiKey(keyId, testUserId));
    }

    @Test
    @DisplayName("Revoke key deactivates it")
    void revokeApiKey_success() {
        UUID keyId = UUID.randomUUID();
        ApiKey key = new ApiKey();
        key.setId(keyId);
        key.setUserId(testUserId);
        key.setActive(true);

        when(repository.findById(keyId)).thenReturn(Optional.of(key));
        when(repository.save(any(ApiKey.class))).thenReturn(key);

        service.revokeApiKey(keyId, testUserId);

        assertFalse(key.isActive());
    }

    @Test
    @DisplayName("List user keys returns metadata without full hashes")
    void listUserKeys_success() {
        ApiKey key1 = new ApiKey();
        key1.setId(UUID.randomUUID());
        key1.setKeyPrefix("abc12345");
        key1.setName("key-1");
        key1.setExpiresAt(OffsetDateTime.now().plusDays(30));
        key1.setRateLimitRpm(1000);

        when(repository.findByUserIdAndIsActiveTrue(testUserId))
                .thenReturn(List.of(key1));

        List<Map<String, Object>> keys = service.listUserKeys(testUserId);

        assertEquals(1, keys.size());
        assertEquals("abc12345...", keys.getFirst().get("prefix"));
        assertFalse((Boolean) keys.getFirst().get("expired"));
    }

    @Test
    @DisplayName("Deactivate expired keys")
    void deactivateExpiredKeys() {
        ApiKey expired1 = new ApiKey();
        expired1.setId(UUID.randomUUID());
        expired1.setUserId(testUserId);
        expired1.setActive(true);

        when(repository.findByIsActiveTrueAndExpiresAtBefore(any(OffsetDateTime.class)))
                .thenReturn(List.of(expired1));
        when(repository.save(any(ApiKey.class))).thenReturn(expired1);

        int count = service.deactivateExpiredKeys();

        assertEquals(1, count);
        assertFalse(expired1.isActive());
    }
}
