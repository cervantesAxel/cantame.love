package com.corazonmio.cantame.domain.serenata.portrait.look;

import java.util.List;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/*
 * The catalog is read once and kept: it only changes with a migration, and a migration means a new deployment, so
 * a running application never sees it change. An empty catalog is not kept, so a missing migration shows up as an
 * error on every use instead of staying hidden behind a cached nothing.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseLookCatalog implements LookCatalog {

    private final LookItemRepository repository;

    private volatile List<LookItem> loaded;

    @Override
    public List<LookItem> items() {
        List<LookItem> items = loaded;
        if (items == null) {
            items = List.copyOf(repository.findByRetiredAtIsNullOrderByLookItemIdAsc());
            if (items.isEmpty()) {
                log.error("The look catalog is empty: the migration that fills it has not run");
            } else {
                log.info("Look catalog loaded: {} items", items.size());
                loaded = items;
            }
        }
        return items;
    }
}
