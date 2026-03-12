package com.tatva.ingestion.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.*;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * SSRF (Server-Side Request Forgery) prevention for the ingestion service.
 * <p>
 * Validates URLs before fetching to block:
 * <ul>
 *   <li>Private/internal IP ranges (10.x, 172.16-31.x, 192.168.x, 127.x)</li>
 *   <li>Link-local addresses (169.254.x)</li>
 *   <li>Cloud metadata endpoints (169.254.169.254)</li>
 *   <li>IPv6 loopback (::1) and link-local (fe80::)</li>
 *   <li>Non-HTTP(S) schemes</li>
 *   <li>Localhost variants</li>
 * </ul>
 *
 * @see <a href="https://owasp.org/www-community/attacks/Server_Side_Request_Forgery">OWASP SSRF</a>
 */
public final class SsrfValidator {

    private static final Logger log = LoggerFactory.getLogger(SsrfValidator.class);

    /** Allowed URI schemes. */
    private static final Set<String> ALLOWED_SCHEMES = Set.of("http", "https");

    /** Blocked hostnames (case-insensitive). */
    private static final Set<String> BLOCKED_HOSTS = Set.of(
            "localhost",
            "localhost.localdomain",
            "ip6-localhost",
            "ip6-loopback",
            "metadata.google.internal",
            "metadata.internal"
    );

    /** Cloud metadata IP. */
    private static final String CLOUD_METADATA_IP = "169.254.169.254";

    /** Patterns for private/reserved IP ranges. */
    private static final List<Pattern> BLOCKED_IP_PATTERNS = List.of(
            // IPv4 loopback
            Pattern.compile("^127\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$"),
            // 10.0.0.0/8
            Pattern.compile("^10\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$"),
            // 172.16.0.0/12
            Pattern.compile("^172\\.(1[6-9]|2\\d|3[01])\\.\\d{1,3}\\.\\d{1,3}$"),
            // 192.168.0.0/16
            Pattern.compile("^192\\.168\\.\\d{1,3}\\.\\d{1,3}$"),
            // Link-local 169.254.0.0/16
            Pattern.compile("^169\\.254\\.\\d{1,3}\\.\\d{1,3}$"),
            // 0.0.0.0
            Pattern.compile("^0\\.0\\.0\\.0$")
    );

    private SsrfValidator() {
        // Utility class
    }

    /**
     * Validate a URL for SSRF safety.
     *
     * @param url the URL to validate
     * @return true if the URL is safe to fetch
     * @throws SsrfException if the URL is blocked
     */
    public static boolean validate(String url) {
        if (url == null || url.isBlank()) {
            throw new SsrfException("URL is null or empty");
        }

        URI uri;
        try {
            uri = new URI(url.trim());
        } catch (URISyntaxException e) {
            throw new SsrfException("Malformed URL: " + e.getMessage());
        }

        // 1. Scheme check
        String scheme = uri.getScheme();
        if (scheme == null || !ALLOWED_SCHEMES.contains(scheme.toLowerCase())) {
            throw new SsrfException("Blocked scheme: " + scheme + ". Only HTTP/HTTPS allowed.");
        }

        // 2. Host check
        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw new SsrfException("URL has no host");
        }

        String hostLower = host.toLowerCase();

        // 3. Blocked hostname check
        if (BLOCKED_HOSTS.contains(hostLower)) {
            log.warn("SSRF blocked: URL {} targets blocked host {}", url, host);
            throw new SsrfException("Blocked host: " + host);
        }

        // 4. IP address check
        if (isBlockedIp(host)) {
            log.warn("SSRF blocked: URL {} resolves to blocked IP range", url);
            throw new SsrfException("Blocked IP range: " + host);
        }

        // 5. DNS resolution check (resolve hostname to IP and verify)
        try {
            InetAddress[] addresses = InetAddress.getAllByName(host);
            for (InetAddress addr : addresses) {
                String ip = addr.getHostAddress();
                if (isBlockedIp(ip)) {
                    log.warn("SSRF blocked: URL {} resolves to blocked IP {}", url, ip);
                    throw new SsrfException("Host " + host + " resolves to blocked IP: " + ip);
                }
                if (addr.isLoopbackAddress() || addr.isLinkLocalAddress()
                        || addr.isSiteLocalAddress() || addr.isAnyLocalAddress()) {
                    log.warn("SSRF blocked: URL {} resolves to internal address {}", url, ip);
                    throw new SsrfException("Host " + host + " resolves to internal address: " + ip);
                }
            }
        } catch (UnknownHostException e) {
            throw new SsrfException("Cannot resolve host: " + host);
        }

        // 6. Port check — block common internal-only ports
        int port = uri.getPort();
        if (port > 0 && (port == 6379 || port == 5432 || port == 27017
                || port == 9200 || port == 7474 || port == 7687
                || port == 2181 || port == 9092)) {
            throw new SsrfException("Blocked port: " + port + " (internal service port)");
        }

        return true;
    }

    private static boolean isBlockedIp(String ip) {
        if (ip == null) return false;

        // Cloud metadata IP
        if (CLOUD_METADATA_IP.equals(ip)) {
            return true;
        }

        // IPv6 loopback
        if ("::1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            return true;
        }

        // Check against patterns
        for (Pattern pattern : BLOCKED_IP_PATTERNS) {
            if (pattern.matcher(ip).matches()) {
                return true;
            }
        }

        // IPv6 private ranges (simplified check)
        if (ip.toLowerCase().startsWith("fd") || ip.toLowerCase().startsWith("fe80")) {
            return true;
        }

        return false;
    }

    /**
     * Exception thrown when an SSRF-unsafe URL is detected.
     */
    public static class SsrfException extends RuntimeException {
        public SsrfException(String message) {
            super(message);
        }
    }
}
