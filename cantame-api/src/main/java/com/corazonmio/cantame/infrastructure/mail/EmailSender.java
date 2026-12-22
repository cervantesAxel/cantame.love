package com.corazonmio.cantame.infrastructure.mail;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

import com.corazonmio.cantame.infrastructure.config.MailProperties;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class EmailSender {

    // Spring only creates the JavaMailSender when spring.mail.host is set
    private final ObjectProvider<JavaMailSender> javaMailSender;
    private final MailProperties properties;

    public boolean isEnabled() {
        return properties.enabled() && javaMailSender.getIfAvailable() != null;
    }

    public void send(String to, String subject, String html, String text) {
        JavaMailSender sender = javaMailSender.getIfAvailable();
        if (!properties.enabled() || sender == null) {
            throw new MailDeliveryException("Mail delivery is not configured", null);
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(properties.from());
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(text, html);
            sender.send(message);
        } catch (MailException | MessagingException e) {
            // e.getMessage() is not used: it can contain the recipient or server details
            throw new MailDeliveryException("Mail delivery failed: " + e.getClass().getSimpleName(), e);
        }
    }
}
