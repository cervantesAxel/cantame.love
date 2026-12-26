package com.corazonmio.cantame.domain.serenata.portrait.look.dto.response;

/* A look together with the version of the rules that decided it */
public record LookSnapshotResponse(LookResponse look, int engineVersion) {}
