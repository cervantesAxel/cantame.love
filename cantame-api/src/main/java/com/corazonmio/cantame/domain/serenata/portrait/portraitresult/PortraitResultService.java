package com.corazonmio.cantame.domain.serenata.portrait.portraitresult;

import java.util.Map;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.serenata.portrait.portraitresult.entity.PortraitResult;

/* The looks frozen when a portrait is archived */
public interface PortraitResultService {
    Map<PortraitAuthor, PortraitResult> findOf(Portrait portrait);
    void freeze(Portrait portrait, PortraitAuthor author, PortraitLook look, int engineVersion);
}
