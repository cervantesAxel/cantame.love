package com.corazonmio.cantame.shared.pagination;

import java.time.Instant;
import java.util.UUID;

/* Ordering tuple of a cursor: a timestamp plus the id as tie-breaker, so equal timestamps are never repeated or skipped */
public record TimeCursor(Instant at, UUID id) {}
