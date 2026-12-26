package com.corazonmio.cantame.domain.serenata.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.UUID;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

class NotificationEmailRendererTest {

    private static final FrontendProperties FRONTEND =
            new FrontendProperties("https://cantame.example", "/", "/signup", "/login", "/serenata/{slug}", "/retrato/{slug}");

    private EmailContent render(String displayName, long dedications) {
        UUID serenadeId = UUID.randomUUID();
        User user = mock(User.class);
        when(user.getDisplayName()).thenReturn(displayName);
        Serenade serenade = mock(Serenade.class);
        when(serenade.getSlug()).thenReturn("axel-18k56");
        when(serenade.getSerenadeId()).thenReturn(serenadeId);
        Notification notification = mock(Notification.class);
        when(notification.getNotificationType()).thenReturn(NotificationType.SERENADE_OPENED);
        when(notification.getUser()).thenReturn(user);
        when(notification.getSerenade()).thenReturn(serenade);
        SerenadeRepository repository = mock(SerenadeRepository.class);
        when(repository.countDedications(serenadeId)).thenReturn(dedications);
        return new NotificationEmailRenderer(FRONTEND, repository).render(notification);
    }

    @Test
    void fillsEveryMarkerInBothVersions() {
        EmailContent email = render("Axel", 7);

        assertThat(email.subject()).isEqualTo("Tu serenata ya abrió");
        assertThat(email.html()).doesNotContain("{{").contains("Axel, tu serenata")
                .contains("href=\"https://cantame.example/serenata/axel-18k56\"")
                .contains("src=\"https://cantame.example/email/logo-mark.png\"")
                .contains("src=\"https://cantame.example/email/serenade-opened.png\"")
                .contains("Te dedicaron 7 canciones.");
        assertThat(email.text()).doesNotContain("{{").contains("Axel, tu serenata ya abrió")
                .contains("https://cantame.example/serenata/axel-18k56").contains("Te dedicaron 7 canciones.");
    }

    @Test
    void escapesTheNameInTheHtmlButNotInThePlainText() {
        EmailContent email = render("<b>\"Axel\"</b>", 2);

        assertThat(email.html()).contains("&lt;b&gt;&quot;Axel&quot;&lt;/b&gt;").doesNotContain("<b>");
        assertThat(email.text()).contains("<b>\"Axel\"</b>");
    }

    @Test
    void summaryAgreesWithTheNumberOfSongs() {
        assertThat(NotificationEmailRenderer.summary(0)).startsWith("Esta vez no llegó ninguna canción");
        assertThat(NotificationEmailRenderer.summary(1)).contains("1 canción.").doesNotContain("canciones");
        assertThat(NotificationEmailRenderer.summary(12)).contains("12 canciones.");
    }
}
