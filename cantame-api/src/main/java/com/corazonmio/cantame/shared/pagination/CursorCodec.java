package com.corazonmio.cantame.shared.pagination;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Base64;
import java.util.UUID;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.shared.pagination.exception.InvalidCursorException;

/* Encodes the cursor as base64url for transport; it does not sign or encrypt it, so never put secrets in it */
@Component
public class CursorCodec {

    private static final String SEPARATOR = "|";

    public String encode(TimeCursor cursor) {
        String raw = cursor.at() + SEPARATOR + cursor.id();
        return Base64.getUrlEncoder().withoutPadding().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    /* Any malformed value is normalized to a 400 */
    public TimeCursor decode(String encoded) {
        try {
            String raw = new String(Base64.getUrlDecoder().decode(encoded), StandardCharsets.UTF_8);
            String[] parts = raw.split("\\|", -1);
            if (parts.length != 2) {
                throw new InvalidCursorException();
            }
            UUID id = UUID.fromString(parts[1]);
            if (!id.toString().equals(parts[1])) {
                throw new InvalidCursorException();
            }
            return new TimeCursor(Instant.parse(parts[0]), id);
        } catch (IllegalArgumentException | DateTimeParseException e) {
            throw new InvalidCursorException();
        }
    }
}
