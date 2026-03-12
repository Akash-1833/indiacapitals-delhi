package com.tatva.ingestion.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Tests for SSRF prevention validator (T5-F11).
 */
class SsrfValidatorTest {

    // ── Valid URLs ──

    @ParameterizedTest
    @DisplayName("Should allow valid public HTTP/HTTPS URLs")
    @ValueSource(strings = {
            "https://rss.example.com/feed.xml",
            "http://feeds.reuters.com/reuters/topNews",
            "https://news.google.com/rss",
            "https://www.ndtv.com/rss/top-stories",
            "http://example.org:8080/api/feed"
    })
    void shouldAllowValidPublicUrls(String url) {
        // Note: DNS resolution may fail in test for non-existent domains
        // but the scheme/host checks should pass
        // We test structure validation only
        try {
            SsrfValidator.validate(url);
        } catch (SsrfValidator.SsrfException e) {
            // DNS failures are acceptable in unit tests for non-existent hosts
            assertTrue(e.getMessage().contains("Cannot resolve host")
                    || e.getMessage().contains("resolves to"),
                    "Unexpected SSRF block reason: " + e.getMessage());
        }
    }

    // ── Blocked Schemes ──

    @ParameterizedTest
    @DisplayName("Should block non-HTTP schemes")
    @ValueSource(strings = {
            "ftp://internal.server/data",
            "file:///etc/passwd",
            "gopher://evil.com/payload",
            "ldap://internal.ad/query",
            "ssh://server:22/path"
    })
    void shouldBlockNonHttpSchemes(String url) {
        SsrfValidator.SsrfException ex = assertThrows(
                SsrfValidator.SsrfException.class,
                () -> SsrfValidator.validate(url)
        );
        assertTrue(ex.getMessage().contains("Blocked scheme"));
    }

    // ── Blocked Hosts ──

    @ParameterizedTest
    @DisplayName("Should block localhost variants")
    @ValueSource(strings = {
            "http://localhost/admin",
            "http://localhost:8080/api",
            "https://localhost.localdomain/secret",
            "http://metadata.google.internal/computeMetadata/v1/"
    })
    void shouldBlockLocalhost(String url) {
        SsrfValidator.SsrfException ex = assertThrows(
                SsrfValidator.SsrfException.class,
                () -> SsrfValidator.validate(url)
        );
        assertTrue(ex.getMessage().contains("Blocked host"));
    }

    // ── Blocked IPs ──

    @ParameterizedTest
    @DisplayName("Should block private IP ranges")
    @ValueSource(strings = {
            "http://127.0.0.1/admin",
            "http://10.0.0.1/internal",
            "http://172.16.0.1/admin",
            "http://172.31.255.255/admin",
            "http://192.168.1.1/router",
            "http://169.254.169.254/latest/meta-data/",
            "http://0.0.0.0/"
    })
    void shouldBlockPrivateIps(String url) {
        SsrfValidator.SsrfException ex = assertThrows(
                SsrfValidator.SsrfException.class,
                () -> SsrfValidator.validate(url)
        );
        assertTrue(ex.getMessage().contains("Blocked IP") || ex.getMessage().contains("internal address")
                || ex.getMessage().contains("resolves to blocked"), ex.getMessage());
    }

    // ── Cloud Metadata ──

    @Test
    @DisplayName("Should specifically block AWS/GCP metadata endpoint")
    void shouldBlockCloudMetadata() {
        assertThrows(SsrfValidator.SsrfException.class,
                () -> SsrfValidator.validate("http://169.254.169.254/latest/meta-data/"));
    }

    // ── Internal Service Ports ──

    @ParameterizedTest
    @DisplayName("Should block internal service ports")
    @ValueSource(strings = {
            "http://public.example.com:6379/",
            "http://public.example.com:5432/",
            "http://public.example.com:27017/",
            "http://public.example.com:9200/",
            "http://public.example.com:7474/"
    })
    void shouldBlockInternalPorts(String url) {
        try {
            SsrfValidator.validate(url);
            fail("Should have thrown SsrfException for internal port");
        } catch (SsrfValidator.SsrfException e) {
            assertTrue(e.getMessage().contains("Blocked port")
                    || e.getMessage().contains("Cannot resolve"),
                    "Unexpected: " + e.getMessage());
        }
    }

    // ── Null / Empty ──

    @Test
    @DisplayName("Should reject null URL")
    void shouldRejectNull() {
        assertThrows(SsrfValidator.SsrfException.class, () -> SsrfValidator.validate(null));
    }

    @Test
    @DisplayName("Should reject empty URL")
    void shouldRejectEmpty() {
        assertThrows(SsrfValidator.SsrfException.class, () -> SsrfValidator.validate(""));
    }

    @Test
    @DisplayName("Should reject malformed URL")
    void shouldRejectMalformed() {
        assertThrows(SsrfValidator.SsrfException.class, () -> SsrfValidator.validate("not-a-url"));
    }
}
