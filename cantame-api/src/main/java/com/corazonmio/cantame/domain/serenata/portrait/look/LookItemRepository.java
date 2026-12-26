package com.corazonmio.cantame.domain.serenata.portrait.look;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;

public interface LookItemRepository extends JpaRepository<LookItem, String> {

    /* What can be offered today, with its styles already loaded so it can be used outside a transaction */
    @EntityGraph(attributePaths = "styles")
    List<LookItem> findByRetiredAtIsNullOrderByLookItemIdAsc();
}
