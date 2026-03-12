package com.tatva.gateway.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.*;

/**
 * Public status endpoint — no authentication required (T5-F31).
 * <p>
 * Provides a lightweight static fallback that works even when
 * downstream services (Neo4j, Elasticsearch, Kafka) are overloaded.
 * Probes downstream /health endpoints with 2-second timeout.
 * </p>
 */
@RestController
@Tag(name = "Status", description = "System status and health monitoring")
public class StatusController {

    private static final Logger log = LoggerFactory.getLogger(StatusController.class);
    private static final int PROBE_TIMEOUT_MS = 2000;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();

    @Value("${tatva.services.graph-url:http://localhost:8082}")
    private String graphUrl;
    @Value("${tatva.services.search-url:http://localhost:8083}")
    private String searchUrl;
    @Value("${tatva.services.ingestion-url:http://localhost:8081}")
    private String ingestionUrl;
    @Value("${tatva.services.analytics-url:http://localhost:8084}")
    private String analyticsUrl;
    @Value("${tatva.services.alert-url:http://localhost:8085}")
    private String alertUrl;
    @Value("${tatva.services.audit-url:http://localhost:8086}")
    private String auditUrl;
    @Value("${tatva.services.nlp-url:http://localhost:8000}")
    private String nlpUrl;
    @Value("${tatva.services.reasoning-url:http://localhost:8001}")
    private String reasoningUrl;

    /**
     * Static status endpoint — always returns quickly (T5-F31).
     * Works even when graph DB or NLP services are overloaded.
     */
    @GetMapping("/api/status")
    @Operation(summary = "System status (static fallback)", description = "Returns system status. Works even when downstream services are overloaded.")
    public ResponseEntity<Map<String, Object>> status() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("system", "TATVA Intelligence Platform");
        body.put("version", "1.0.0-SNAPSHOT");
        body.put("status", "OPERATIONAL");
        body.put("timestamp", Instant.now().toString());

        // Parallel health probes with 2s timeout
        Map<String, String> services = new LinkedHashMap<>();
        services.put("api-gateway", "UP"); // We're responding, so we're up

        Map<String, Future<String>> futures = new LinkedHashMap<>();
        futures.put("graph-service", executor.submit(() -> probeHealth(graphUrl)));
        futures.put("search-service", executor.submit(() -> probeHealth(searchUrl)));
        futures.put("ingestion-service", executor.submit(() -> probeHealth(ingestionUrl)));
        futures.put("analytics-service", executor.submit(() -> probeHealth(analyticsUrl)));
        futures.put("alert-service", executor.submit(() -> probeHealth(alertUrl)));
        futures.put("audit-service", executor.submit(() -> probeHealth(auditUrl)));
        futures.put("nlp-service", executor.submit(() -> probeHealth(nlpUrl)));
        futures.put("reasoning-service", executor.submit(() -> probeHealth(reasoningUrl)));

        for (Map.Entry<String, Future<String>> entry : futures.entrySet()) {
            try {
                services.put(entry.getKey(), entry.getValue().get(PROBE_TIMEOUT_MS, TimeUnit.MILLISECONDS));
            } catch (TimeoutException | InterruptedException | ExecutionException e) {
                services.put(entry.getKey(), "UNREACHABLE");
            }
        }

        body.put("services", services);

        long upCount = services.values().stream().filter("UP"::equals).count();
        if (upCount == services.size()) {
            body.put("status", "ALL_OPERATIONAL");
        } else if (upCount > 1) {
            body.put("status", "DEGRADED");
        } else {
            body.put("status", "CRITICAL");
        }

        return ResponseEntity.ok(body);
    }

    private String probeHealth(String baseUrl) {
        try {
            ResponseEntity<String> response = restTemplate.getForEntity(
                    baseUrl + "/health", String.class);
            return response.getStatusCode().is2xxSuccessful() ? "UP" : "DOWN";
        } catch (Exception e) {
            return "DOWN";
        }
    }
}
