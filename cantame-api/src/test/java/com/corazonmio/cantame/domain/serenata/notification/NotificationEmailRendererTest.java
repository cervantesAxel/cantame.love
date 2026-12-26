package com.corazonmio.cantame.domain.serenata.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portraitsong.PortraitSongService;
import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

class NotificationEmailRendererTest {

    private static final FrontendProperties FRONTEND =
            new FrontendProperties("https://cantame.example", "/", "/signup", "/login", "/serenata/{slug}", "/retrato/{slug}",
                    "/mariachi/{slug}");
    private final NotificationRepository notificationRepository = mock(NotificationRepository.class);
    private final PortraitSongService portraitSongService = mock(PortraitSongService.class);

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
        return renderer(repository).render(notification);
    }

    private NotificationEmailRenderer renderer(SerenadeRepository serenades) {
        return new NotificationEmailRenderer(FRONTEND, serenades, notificationRepository, portraitSongService);
    }

    private EmailContent renderPortrait(String displayName, long songs, Instant lastSent) {
        Portrait portrait = mock(Portrait.class);
        when(portrait.getSlug()).thenReturn("axel-a1b2c3");
        UUID portraitId = UUID.randomUUID();
        when(portrait.getPortraitId()).thenReturn(portraitId);
        User user = mock(User.class);
        when(user.getDisplayName()).thenReturn(displayName);
        Notification notification = mock(Notification.class);
        when(notification.getNotificationType()).thenReturn(NotificationType.PORTRAIT_SONG_ADDED);
        when(notification.getUser()).thenReturn(user);
        when(notification.getPortrait()).thenReturn(portrait);
        when(notificationRepository.findLastSentAt(portraitId, NotificationType.PORTRAIT_SONG_ADDED))
                .thenReturn(Optional.ofNullable(lastSent));
        when(portraitSongService.countOthersSince(portrait, lastSent)).thenReturn(songs);
        return renderer(mock(SerenadeRepository.class)).render(notification);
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
    void theMariachiEmailFillsEveryMarkerInBothVersionsAndLinksToTheBuilder() {
        EmailContent email = renderPortrait("Axel Cervantes", 3, null);

        assertThat(email.subject()).isEqualTo("Tu mariachi tiene canciones nuevas");
        assertThat(email.html()).doesNotContain("{{").contains("Axel, tu mariachi tiene")
                .contains("canciones nuevas</em>")
                .contains("Llegaron 3 canciones nuevas a tu mariachi.")
                .contains("href=\"https://cantame.example/mariachi/axel-a1b2c3\"")
                .contains("src=\"https://cantame.example/email/logo-mark.png\"")
                .contains("src=\"https://cantame.example/email/portrait-song-added.png\"");
        assertThat(email.text()).doesNotContain("{{").contains("Axel, tu mariachi tiene canciones nuevas")
                .contains("Llegaron 3 canciones nuevas a tu mariachi.")
                .contains("https://cantame.example/mariachi/axel-a1b2c3");
    }

    @Test
    void oneSongIsSaidInTheSingular() {
        EmailContent email = renderPortrait("Axel", 1, null);

        assertThat(email.subject()).isEqualTo("Tu mariachi tiene una canción nueva");
        assertThat(email.html()).contains("Axel, tu mariachi tiene <em style=\"color:#c2325a;font-style:italic;\">una canción nueva</em>")
                .contains("Alguien acaba de agregar 1 canción a tu mariachi.");
        assertThat(email.text()).contains("Axel, tu mariachi tiene una canción nueva");
    }

    @Test
    void theCountIsOfWhatCameAfterTheLastEmailAndNeverNamesASongOrASender() {
        Instant lastSent = Instant.parse("2026-12-20T10:00:00Z");

        EmailContent email = renderPortrait("Axel", 2, lastSent);

        assertThat(email.html()).contains("Llegaron 2 canciones nuevas");
        verify(portraitSongService).countOthersSince(org.mockito.ArgumentMatchers.any(Portrait.class), org.mockito.ArgumentMatchers.eq(lastSent));
        // Only a number: nothing in the email could identify a song or the person who sent it
        assertThat(email.html() + email.text()).doesNotContainIgnoringCase("artista").doesNotContainIgnoringCase("quién la mandó");
    }

    @Test
    void theMariachiEmailEscapesTheNameInTheHtmlButNotInThePlainText() {
        EmailContent email = renderPortrait("<b>Axel</b> Cervantes", 2, null);

        assertThat(email.html()).contains("&lt;b&gt;Axel&lt;/b&gt;, tu mariachi").doesNotContain("<b>");
        assertThat(email.text()).contains("<b>Axel</b>, tu mariachi");
    }

    @Test
    void theMariachiSummaryAgreesWithTheNumberOfSongs() {
        assertThat(NotificationEmailRenderer.portraitSummary(0)).isEqualTo("Llegaron canciones nuevas a tu mariachi.");
        assertThat(NotificationEmailRenderer.portraitSummary(1)).contains("1 canción").doesNotContain("canciones");
        assertThat(NotificationEmailRenderer.portraitSummary(25)).contains("25 canciones nuevas");
    }

    @Test
    void theFirstNameIsWhatTheHeadlineUses() {
        assertThat(NotificationEmailRenderer.firstName("Axel Cervantes")).isEqualTo("Axel");
        assertThat(NotificationEmailRenderer.firstName("  Ana  María ")).isEqualTo("Ana");
        assertThat(NotificationEmailRenderer.firstName("Madonna")).isEqualTo("Madonna");
        assertThat(NotificationEmailRenderer.firstName(null)).isEmpty();
    }

    @Test
    void summaryAgreesWithTheNumberOfSongs() {
        assertThat(NotificationEmailRenderer.summary(0)).startsWith("Esta vez no llegó ninguna canción");
        assertThat(NotificationEmailRenderer.summary(1)).contains("1 canción.").doesNotContain("canciones");
        assertThat(NotificationEmailRenderer.summary(12)).contains("12 canciones.");
    }
}
