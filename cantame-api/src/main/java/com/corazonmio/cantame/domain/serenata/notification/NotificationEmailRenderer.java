package com.corazonmio.cantame.domain.serenata.notification;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portraitsong.PortraitSongService;
import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

/*
 * Fills the templates in resources/mail. Markers of the serenade one: {{name}}, {{serenadeUrl}}, {{summary}} (how many
 * songs were dedicated). Markers of the mariachi one: {{name}}, {{newSongs}} (the headline's "una canción nueva" /
 * "canciones nuevas"), {{summary}} (how many came), {{portraitUrl}} and {{settingsUrl}}. Both HTML ones also take
 * {{logoUrl}} and {{illustrationUrl}} (PNG files that the front end serves from /email: mail clients do not render
 * SVG).
 */
@Component
public class NotificationEmailRenderer {

    private static final String SERENADE_OPENED_SUBJECT = "Tu serenata ya abrió";
    private static final String PORTRAIT_ONE_SONG_SUBJECT = "Tu mariachi tiene una canción nueva";
    private static final String PORTRAIT_SONGS_SUBJECT = "Tu mariachi tiene canciones nuevas";

    private final FrontendProperties frontend;
    private final SerenadeRepository serenadeRepository;
    private final NotificationRepository notificationRepository;
    private final PortraitSongService portraitSongService;
    private final String serenadeOpenedHtml;
    private final String serenadeOpenedText;
    private final String portraitSongAddedHtml;
    private final String portraitSongAddedText;

    public NotificationEmailRenderer(FrontendProperties frontend, SerenadeRepository serenadeRepository,
            NotificationRepository notificationRepository, PortraitSongService portraitSongService) {
        this.frontend = frontend;
        this.serenadeRepository = serenadeRepository;
        this.notificationRepository = notificationRepository;
        this.portraitSongService = portraitSongService;
        this.serenadeOpenedHtml = load("mail/serenade-opened.html");
        this.serenadeOpenedText = load("mail/serenade-opened.txt");
        this.portraitSongAddedHtml = load("mail/portrait-song-added.html");
        this.portraitSongAddedText = load("mail/portrait-song-added.txt");
    }

    public EmailContent render(Notification notification) {
        return switch (notification.getNotificationType()) {
            case SERENADE_OPENED -> serenadeOpened(notification);
            case PORTRAIT_SONG_ADDED -> portraitSongAdded(notification);
        };
    }

    private EmailContent serenadeOpened(Notification notification) {
        String name = notification.getUser().getDisplayName();
        String url = frontend.serenadeUrl(notification.getSerenade().getSlug());
        String summary = summary(serenadeRepository.countDedications(notification.getSerenade().getSerenadeId()));
        String html = fill(serenadeOpenedHtml, HtmlUtils.htmlEscape(name), HtmlUtils.htmlEscape(url), summary)
                .replace("{{logoUrl}}", HtmlUtils.htmlEscape(frontend.assetUrl("/email/logo-mark.png")))
                .replace("{{illustrationUrl}}", HtmlUtils.htmlEscape(frontend.assetUrl("/email/serenade-opened.png")));
        return new EmailContent(SERENADE_OPENED_SUBJECT, html, fill(serenadeOpenedText, name, url, summary));
    }

    /*
     * Counts only: no titles and never who sent them (nobody knows), so the email gives away nothing that the
     * owner should discover on the page. The count is of what came after the last email about this portrait.
     */
    private EmailContent portraitSongAdded(Notification notification) {
        Portrait portrait = notification.getPortrait();
        Instant since = notificationRepository
                .findLastSentAt(portrait.getPortraitId(), NotificationType.PORTRAIT_SONG_ADDED).orElse(null);
        long songs = portraitSongService.countOthersSince(portrait, since);

        String name = firstName(notification.getUser().getDisplayName());
        String url = frontend.portraitOwnerUrl(portrait.getSlug());
        String summary = portraitSummary(songs);
        String newSongs = songs == 1 ? "una canción nueva" : "canciones nuevas";

        String html = portraitSongAddedHtml
                .replace("{{name}}", HtmlUtils.htmlEscape(name))
                .replace("{{newSongs}}", newSongs)
                .replace("{{summary}}", summary)
                .replace("{{portraitUrl}}", HtmlUtils.htmlEscape(url))
                .replace("{{settingsUrl}}", HtmlUtils.htmlEscape(url))
                .replace("{{logoUrl}}", HtmlUtils.htmlEscape(frontend.assetUrl("/email/logo-mark.png")))
                .replace("{{illustrationUrl}}", HtmlUtils.htmlEscape(frontend.assetUrl("/email/portrait-song-added.png")));
        String text = portraitSongAddedText
                .replace("{{name}}", name)
                .replace("{{newSongs}}", newSongs)
                .replace("{{summary}}", summary)
                .replace("{{portraitUrl}}", url)
                .replace("{{settingsUrl}}", url);
        return new EmailContent(songs == 1 ? PORTRAIT_ONE_SONG_SUBJECT : PORTRAIT_SONGS_SUBJECT, html, text);
    }

    static String portraitSummary(long songs) {
        if (songs <= 0) {
            return "Llegaron canciones nuevas a tu mariachi.";
        }
        if (songs == 1) {
            return "Alguien acaba de agregar 1 canción a tu mariachi.";
        }
        return "Llegaron " + songs + " canciones nuevas a tu mariachi.";
    }

    /* "Axel Cervantes" is "Axel" in a headline; a name that cannot be split stays as it is */
    static String firstName(String displayName) {
        String trimmed = displayName == null ? "" : displayName.trim();
        int space = trimmed.indexOf(' ');
        return space > 0 ? trimmed.substring(0, space) : trimmed;
    }

    static String summary(long dedications) {
        if (dedications <= 0) {
            return "Esta vez no llegó ninguna canción, pero tu serenata ya está abierta.";
        }
        if (dedications == 1) {
            return "Te dedicaron 1 canción. Ya puedes escucharla y leer quién te la dedicó.";
        }
        return "Te dedicaron " + dedications + " canciones. Ya puedes escuchar cada canción y leer quién te la dedicó.";
    }

    private static String fill(String template, String name, String url, String summary) {
        return template.replace("{{name}}", name).replace("{{serenadeUrl}}", url).replace("{{summary}}", summary);
    }

    private static String load(String path) {
        try {
            return new ClassPathResource(path).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Email template not found: " + path, e);
        }
    }
}
