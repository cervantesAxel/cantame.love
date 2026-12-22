package com.corazonmio.cantame.shared.pagination;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class Paginator {

    private final CursorCodec cursorCodec;

    /* rows must have been queried with limit + 1 so hasNextPage can be known; only limit items are returned */
    public <E, R> Paginated<List<R>> cursor(List<E> rows, int limit, String currentCursor,
            Function<E, TimeCursor> cursorOf, Function<E, R> mapper) {
        boolean hasNextPage = rows.size() > limit;
        List<E> page = hasNextPage ? rows.subList(0, limit) : rows;
        String nextCursor = hasNextPage
                ? cursorCodec.encode(cursorOf.apply(page.get(page.size() - 1)))
                : null;
        return new Paginated<>(
                page.stream().map(mapper).toList(),
                new Pagination.Cursor(limit, hasNextPage, nextCursor, currentCursor));
    }

    /* pageNumber is 1-based, as in the query */
    public <E, R> Paginated<List<R>> offset(Page<E> page, int pageNumber, int limit, Function<E, R> mapper) {
        int totalPages = page.getTotalPages();
        return new Paginated<>(
                page.getContent().stream().map(mapper).toList(),
                new Pagination.Offset(pageNumber, limit, page.getTotalElements(), totalPages,
                        pageNumber < totalPages, pageNumber > 1));
    }
}
