package com.corazonmio.cantame.domain.serenata.portrait.portraitresult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portraitresult.entity.PortraitResult;

class PortraitResultServiceImplTest {

    private final PortraitResultRepository resultRepository = mock(PortraitResultRepository.class);
    private final PortraitResultServiceImpl service = new PortraitResultServiceImpl(resultRepository);

    private final Portrait portrait = new Portrait(mock(User.class), "ana-abc123");
    private final UUID portraitId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(portrait, "portraitId", portraitId);
    }

    private static PortraitLook look() {
        return new PortraitLook(null, new LookItem("shirt.a", LookSlot.SHIRT), null, new LookItem("bottom.a", LookSlot.BOTTOM),
                new LookItem("shoes.a", LookSlot.SHOES), null, new LookItem("tone.a", LookSlot.TONE));
    }

    @Test
    void anActivePortraitHasNothingFrozenAndTheDatabaseIsNotAsked() {
        assertThat(service.findOf(portrait)).isEmpty();
        verifyNoInteractions(resultRepository);
    }

    @Test
    void anArchivedPortraitReturnsItsFrozenLooksBySide() {
        ReflectionTestUtils.setField(portrait, "portraitStatus", PortraitStatus.ARCHIVED);
        PortraitResult self = new PortraitResult(portrait, PortraitAuthor.SELF, look(), 1);
        PortraitResult others = new PortraitResult(portrait, PortraitAuthor.OTHERS, look(), 1);
        when(resultRepository.findByPortrait_PortraitId(portraitId)).thenReturn(List.of(self, others));

        Map<PortraitAuthor, PortraitResult> stored = service.findOf(portrait);

        assertThat(stored).containsEntry(PortraitAuthor.SELF, self).containsEntry(PortraitAuthor.OTHERS, others);
    }

    @Test
    void freezingSavesTheLookWithTheEngineVersion() {
        PortraitLook look = look();

        service.freeze(portrait, PortraitAuthor.OTHERS, look, 4);

        ArgumentCaptor<PortraitResult> saved = ArgumentCaptor.forClass(PortraitResult.class);
        verify(resultRepository).save(saved.capture());
        assertThat(saved.getValue().getAuthor()).isEqualTo(PortraitAuthor.OTHERS);
        assertThat(saved.getValue().getEngineVersion()).isEqualTo(4);
        assertThat(saved.getValue().getLook()).isSameAs(look);
    }
}
