package com.corazonmio.cantame.domain.serenata.serenade.record;

import java.util.UUID;

/* How many dedications a serenade has. Only the number: nothing about who sent what */
public record SerenadeDedicationCount(UUID serenadeId, long total) {}
