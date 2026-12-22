package com.corazonmio.cantame.shared.pagination.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record OffsetQuery(
        @Min(1) Integer page,
        @Min(1) @Max(100) Integer limit) {

    public static final int DEFAULT_PAGE = 1;
    public static final int DEFAULT_LIMIT = 100;

    public OffsetQuery {
        if (page == null) {
            page = DEFAULT_PAGE;
        }
        if (limit == null) {
            limit = DEFAULT_LIMIT;
        }
    }
}
