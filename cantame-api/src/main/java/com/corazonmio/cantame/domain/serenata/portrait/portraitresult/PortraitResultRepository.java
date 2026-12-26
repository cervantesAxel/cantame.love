package com.corazonmio.cantame.domain.serenata.portrait.portraitresult;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.corazonmio.cantame.domain.serenata.portrait.portraitresult.entity.PortraitResult;

public interface PortraitResultRepository extends JpaRepository<PortraitResult, UUID> {
    /* At most two: one per side that had songs when the portrait was archived */
    List<PortraitResult> findByPortrait_PortraitId(UUID portraitId);
}
