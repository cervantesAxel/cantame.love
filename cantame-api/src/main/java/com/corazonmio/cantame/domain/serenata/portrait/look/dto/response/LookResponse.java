package com.corazonmio.cantame.domain.serenata.portrait.look.dto.response;

/* Catalog ids, which the front end uses to find each drawing. null = an optional slot left empty. */
public record LookResponse(
    String headAccessory,
    String shirt,
    String outerwear,
    String bottom,
    String shoes,
    String bodyAccessory,
    String tone
) {}
