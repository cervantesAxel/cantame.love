package com.corazonmio.cantame.domain.portrait.portrait;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.web.bind.annotation.RequestMapping;

/*
 * The routes are what the front end and PublicEndpoints depend on. This reads the annotations (the class prefix plus
 * each method) so moving a prefix to the class, or the other way, cannot change a URL without this test saying so.
 * "/api/v1" is added by WebConfig and is not part of the controller.
 */
class PortraitControllerRoutesTest {

    @Test
    void theRoutesAreTheOnesThatWereDesigned() {
        assertThat(routes()).containsExactlyInAnyOrder(
            "POST /portraits",
            "GET /portraits/me",
            "GET /portraits/me/{slug}",
            "POST /portraits/me/{slug}/songs",
            "DELETE /portraits/me/{slug}/songs/{songId}",
            "GET /portraits/me/{slug}/songs",
            "PATCH /portraits/me/{slug}/songs/{songId}/visibility",
            "PATCH /portraits/me/{slug}/visibility",
            "POST /portraits/me/{slug}/seal",
            "DELETE /portraits/me/{slug}",
            "POST /portraits/me/{slug}/archive",
            "GET /portraits/{slug}",
            "POST /portraits/{slug}/songs");
    }

    private static List<String> routes() {
        RequestMapping onClass = AnnotatedElementUtils.findMergedAnnotation(PortraitController.class, RequestMapping.class);
        String prefix = onClass == null || onClass.value().length == 0 ? "" : onClass.value()[0];
        return Arrays.stream(PortraitController.class.getDeclaredMethods())
                .map(PortraitControllerRoutesTest::routeOf)
                .filter(route -> route != null)
                .map(route -> route.replace(" ", " " + prefix))
                .toList();
    }

    /* "VERB path" for a handler method, or null if the method is not a handler */
    private static String routeOf(Method method) {
        RequestMapping mapping = AnnotatedElementUtils.findMergedAnnotation(method, RequestMapping.class);
        if (mapping == null) {
            return null;
        }
        String path = mapping.value().length == 0 ? "" : mapping.value()[0];
        return mapping.method()[0].name() + " " + path;
    }
}
