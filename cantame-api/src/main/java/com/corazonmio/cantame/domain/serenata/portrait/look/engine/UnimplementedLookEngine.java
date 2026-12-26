package com.corazonmio.cantame.domain.serenata.portrait.look.engine;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;

/*
 * STAND-IN until the rules engine exists: it decides nothing, so no figure is ever drawn and a portrait that has
 * songs cannot be archived (see LookEngineUnavailableException). Delete this class when the real engine is added.
 */
@Component
public class UnimplementedLookEngine implements PortraitLookEngine {
    @Override
    public int version() {
        return 1;
    }

    @Override
    public Optional<PortraitLook> resolve(List<SongRef> songs) {
        return Optional.empty();
    }
}
