package com.jaldrishti.hydrology;

import com.jaldrishti.hydrology.controller.HealthController;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class HealthControllerTest {

    private final HealthController controller = new HealthController();

    @Test
    void healthEndpointReturnsUpStatus() {
        Map<String, Object> health = controller.health();

        assertThat(health)
                .containsEntry("service", "hydrology-service")
                .containsEntry("status", "UP")
                .containsKey("timestamp");
    }
}
