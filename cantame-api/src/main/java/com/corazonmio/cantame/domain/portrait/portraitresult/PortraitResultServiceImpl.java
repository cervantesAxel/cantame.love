package com.corazonmio.cantame.domain.portrait.portraitresult;

import java.util.EnumMap;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portraitresult.entity.PortraitResult;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PortraitResultServiceImpl implements PortraitResultService {

    private final PortraitResultRepository resultRepository;

    @Override
    @Transactional(readOnly = true)
    public Map<PortraitAuthor, PortraitResult> findOf(Portrait portrait) {
        Map<PortraitAuthor, PortraitResult> stored = new EnumMap<>(PortraitAuthor.class);
        // A draft has none; a created portrait has its owner's side, an archived one has every side that had songs
        if (!portrait.isDraft()) {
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
