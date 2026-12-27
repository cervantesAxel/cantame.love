package com.corazonmio.cantame.domain.portrait.portraitresult;

import java.util.Map;

import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portraitresult.entity.PortraitResult;

/* The looks frozen: the owner's side when the portrait is created, the other side when it is archived */
public interface PortraitResultService {
    Map<PortraitAuthor, PortraitResult> findOf(Portrait portrait);
    void freeze(Portrait portrait, PortraitAuthor author, PortraitLook look, int engineVersion);
}
