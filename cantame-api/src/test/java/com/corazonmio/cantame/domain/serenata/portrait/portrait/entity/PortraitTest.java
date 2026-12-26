package com.corazonmio.cantame.domain.serenata.portrait.portrait.entity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitVisibility;

class PortraitTest {

    @Test
    void aNewPortraitIsActiveAndPrivate() {
        Portrait portrait = new Portrait(null, "axel-abc12");

        assertThat(portrait.getPortraitStatus()).isEqualTo(PortraitStatus.ACTIVE);
        assertThat(portrait.getVisibility()).isEqualTo(PortraitVisibility.NONE);
    }

    @Test
    void archivingIsOneWay() {
        Portrait portrait = new Portrait(null, "axel-abc12");
        portrait.archive(Instant.parse("2027-02-14T12:00:00Z"));

        assertThat(portrait.isArchived()).isTrue();
        assertThatThrownBy(() -> portrait.archive(Instant.now())).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void theVisibilityCanChangeBeforeAndAfterArchiving() {
        Portrait portrait = new Portrait(null, "axel-abc12");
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
