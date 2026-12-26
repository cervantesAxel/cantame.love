package com.corazonmio.cantame.domain.serenata.notification.enums;

/* Keep in step with ck_notifications_type and ck_notifications_subject (V10) */
public enum NotificationType {
    /* The season opened: points at a serenade */
    SERENADE_OPENED,
    /* Other people added songs to a mariachi: points at a portrait. One waiting per portrait, see V10. */
    PORTRAIT_SONG_ADDED
}
