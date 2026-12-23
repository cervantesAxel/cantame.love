package com.corazonmio.cantame.domain.serenata.notification;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

/*
 * Fills the templates in resources/mail. Markers: {{name}}, {{serenadeUrl}}, {{summary}} (how many songs were
 * dedicated) and, in the HTML one only, {{logoUrl}} and {{illustrationUrl}} (PNG files that the front end serves
 * from /email: mail clients do not render SVG).
 */
@Component
public class NotificationEmailRenderer {

    private static final String SERENADE_OPENED_SUBJECT = "Tu serenata ya abrió";

    private final FrontendProperties frontend;
    private final SerenadeRepository serenadeRepository;
    private final String serenadeOpenedHtml;
    private final String serenadeOpenedText;

    public NotificationEmailRenderer(FrontendProperties frontend, SerenadeRepository serenadeRepository) {
        this.frontend = frontend;
        this.serenadeRepository = serenadeRepository;
        this.serenadeOpenedHtml = load("mail/serenade-opened.html");
        this.serenadeOpenedText = load("mail/serenade-opened.txt");
    }

    public EmailContent render(Notification notification) {
        return switch (notification.getNotificationType()) {
            case SERENADE_OPENED -> serenadeOpened(notification);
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
