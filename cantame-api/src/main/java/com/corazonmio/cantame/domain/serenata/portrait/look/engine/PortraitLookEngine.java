package com.corazonmio.cantame.domain.serenata.portrait.look.engine;

import java.util.List;
import java.util.Optional;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;

/*
 * The rules that turn songs into what the figure wears. Pure: the same songs always give the same look, so while a
 * portrait is active nothing needs to be stored. version() is saved with every frozen look.
 */
public interface PortraitLookEngine {
    int version();

    /* The look for these songs, or empty if the rules cannot decide one */
    Optional<PortraitLook> resolve(List<SongRef> songs);
}
