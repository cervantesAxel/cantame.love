package com.corazonmio.cantame.domain.serenata.portrait.look;

import java.util.List;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;

/* What the rules can choose from: the items that are not retired, each with how much it suits every style */
public interface LookCatalog {
    List<LookItem> items();
}
