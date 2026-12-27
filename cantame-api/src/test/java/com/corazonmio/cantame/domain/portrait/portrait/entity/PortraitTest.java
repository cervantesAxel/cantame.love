package com.corazonmio.cantame.domain.portrait.portrait.entity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;

class PortraitTest {

    @Test
    void aNewPortraitIsADraftAndPrivate() {
        Portrait portrait = new Portrait(null, "axel-abc12");

        assertThat(portrait.getPortraitStatus()).isEqualTo(PortraitStatus.DRAFT);
        assertThat(portrait.isDraft()).isTrue();
        assertThat(portrait.getSealedAt()).isNull();
        assertThat(portrait.getVisibility()).isEqualTo(PortraitVisibility.NONE);
    }

    @Test
    void sealingCreatesThePortraitOnceAndWritesTheDate() {
        Portrait portrait = new Portrait(null, "axel-abc12");
        Instant now = Instant.parse("2027-02-10T12:00:00Z");

        portrait.seal(now);

        assertThat(portrait.isActive()).isTrue();
        assertThat(portrait.getSealedAt()).isEqualTo(now);
        assertThatThrownBy(() -> portrait.seal(Instant.now())).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void archivingIsOneWayAndOnlyForAPortraitThatWasCreated() {
        Portrait portrait = new Portrait(null, "axel-abc12");

        assertThatThrownBy(() -> portrait.archive(Instant.now())).isInstanceOf(IllegalStateException.class);

        portrait.seal(Instant.parse("2027-02-10T12:00:00Z"));
        portrait.archive(Instant.parse("2027-02-14T12:00:00Z"));

        assertThat(portrait.isArchived()).isTrue();
        assertThatThrownBy(() -> portrait.archive(Instant.now())).isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> portrait.seal(Instant.now())).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void theVisibilityCanChangeInAnyStatus() {
        Portrait portrait = new Portrait(null, "axel-abc12");
        portrait.changeVisibility(PortraitVisibility.OTHERS);
        portrait.seal(Instant.now());
        portrait.changeVisibility(PortraitVisibility.BOTH);
        portrait.archive(Instant.now());
        portrait.changeVisibility(PortraitVisibility.SELF);

        assertThat(portrait.getVisibility()).isEqualTo(PortraitVisibility.SELF);
        assertThatThrownBy(() -> portrait.changeVisibility(null)).isInstanceOf(NullPointerException.class);
    }

    @Test
    void eachVisibilityShowsTheSidesItSays() {
        assertThat(PortraitVisibility.NONE.showsSelf()).isFalse();
        assertThat(PortraitVisibility.NONE.showsOthers()).isFalse();
        assertThat(PortraitVisibility.SELF.showsSelf()).isTrue();
        assertThat(PortraitVisibility.SELF.showsOthers()).isFalse();
        assertThat(PortraitVisibility.OTHERS.showsSelf()).isFalse();
        assertThat(PortraitVisibility.OTHERS.showsOthers()).isTrue();
        assertThat(PortraitVisibility.BOTH.showsSelf()).isTrue();
        assertThat(PortraitVisibility.BOTH.showsOthers()).isTrue();
    }
}
