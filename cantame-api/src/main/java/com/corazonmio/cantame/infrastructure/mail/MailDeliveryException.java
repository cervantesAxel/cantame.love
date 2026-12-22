package com.corazonmio.cantame.infrastructure.mail;

/*
 * Delivery failure with a message that is safe to store and log: provider errors can carry
 * addresses or credentials, so only the kind of failure is kept, never the original message.
 */
public class MailDeliveryException extends RuntimeException {
    public MailDeliveryException(String message, Throwable cause) {
        super(message, cause);
    }
}
