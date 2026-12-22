package com.corazonmio.cantame.shared.pagination.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record CursorQuery(
        @Size(max = 200) String after,
        @Min(1) @Max(100) Integer limit) {

    public static final int DEFAULT_LIMIT = 100;

    public CursorQuery {
        if (after != null && after.isBlank()) {
            after = null;
        }
        if (limit == null) {
            limit = DEFAULT_LIMIT;
        }
    }
}
