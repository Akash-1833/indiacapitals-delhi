package com.tatva.gateway.controller;

import com.tatva.gateway.service.ApiKeyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * REST controller for API key management with 90-day rotation (T5-F9).
 * <p>
 * Supports key creation, rotation, revocation, and listing.
 * API keys expire every 90 days — consumers must rotate before expiry.
 * </p>
 */
@RestController
@RequestMapping("/api/keys")
@Tag(name = "API Keys", description = "API key management with 90-day rotation enforcement")
public class ApiKeyController {

    private final ApiKeyService apiKeyService;

    public ApiKeyController(ApiKeyService apiKeyService) {
        this.apiKeyService = apiKeyService;
    }

    @PostMapping
    @Operation(summary = "Create a new API key",
            description = "Generates a new API key for the user. The plaintext key is returned ONCE — store it securely.")
    public ResponseEntity<Map<String, Object>> createKey(
            @RequestParam UUID userId,
            @RequestParam String name) {
        Map<String, Object> result = apiKeyService.createApiKey(userId, name);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PostMapping("/{keyId}/rotate")
    @Operation(summary = "Rotate an API key",
            description = "Deactivates the old key and creates a new one with the same permissions. 90-day expiry.")
    public ResponseEntity<Map<String, Object>> rotateKey(
            @PathVariable UUID keyId,
            @RequestParam UUID userId) {
        Map<String, Object> result = apiKeyService.rotateApiKey(keyId, userId);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{keyId}")
    @Operation(summary = "Revoke an API key",
            description = "Permanently deactivates the specified key.")
    public ResponseEntity<Void> revokeKey(
            @PathVariable UUID keyId,
            @RequestParam UUID userId) {
        apiKeyService.revokeApiKey(keyId, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "List active keys for a user",
            description = "Returns all active API keys (showing prefixes, not full keys) with expiry information.")
    public ResponseEntity<List<Map<String, Object>>> listKeys(@PathVariable UUID userId) {
        return ResponseEntity.ok(apiKeyService.listUserKeys(userId));
    }

    @PostMapping("/expire")
    @Operation(summary = "Deactivate expired keys (admin)",
            description = "Finds and deactivates all API keys past their expiration date.")
    public ResponseEntity<Map<String, Object>> expireKeys() {
        int count = apiKeyService.deactivateExpiredKeys();
        return ResponseEntity.ok(Map.of(
                "deactivated", count,
                "message", count > 0 ? count + " expired key(s) deactivated" : "No expired keys found"
        ));
    }
}
