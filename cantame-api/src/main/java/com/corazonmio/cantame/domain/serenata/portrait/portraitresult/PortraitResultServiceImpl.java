package com.corazonmio.cantame.domain.serenata.portrait.portraitresult;

import java.util.EnumMap;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.serenata.portrait.portraitresult.entity.PortraitResult;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PortraitResultServiceImpl implements PortraitResultService {

    private final PortraitResultRepository resultRepository;

    @Override
    @Transactional(readOnly = true)
    public Map<PortraitAuthor, PortraitResult> findOf(Portrait portrait) {
        Map<PortraitAuthor, PortraitResult> stored = new EnumMap<>(PortraitAuthor.class);
        if (portrait.isArchived()) {
            resultRepository.findByPortrait_PortraitId(portrait.getPortraitId())
                    .forEach(result -> stored.put(result.getAuthor(), result));
        }
        return stored;
    }

    @Override
    @Transactional
    public void freeze(Portrait portrait, PortraitAuthor author, PortraitLook look, int engineVersion) {
        resultRepository.save(new PortraitResult(portrait, author, look, engineVersion));
    }
}
