package com.corazonmio.cantame.domain.serenata.notification;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

/*
 * Fills the templates in resources/mail. The HTML one is meant to be the export of the react-email template:
 * it only has to keep the {{name}} and {{serenadeUrl}} markers.
 */
@Component
public class NotificationEmailRenderer {

    private static final String SERENADE_OPENED_SUBJECT = "Tu serenata se abrió";

    private final FrontendProperties frontend;
    private final String serenadeOpenedHtml;
    private final String serenadeOpenedText;

    public NotificationEmailRenderer(FrontendProperties frontend) {
        this.frontend = frontend;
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
        return new EmailContent(
                SERENADE_OPENED_SUBJECT,
                fill(serenadeOpenedHtml, HtmlUtils.htmlEscape(name), HtmlUtils.htmlEscape(url)),
                fill(serenadeOpenedText, name, url));
    }

    private static String fill(String template, String name, String url) {
        return template.replace("{{name}}", name).replace("{{serenadeUrl}}", url);
    }

    private static String load(String path) {
        try {
            return new ClassPathResource(path).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Email template not found: " + path, e);
        }
    }
}
