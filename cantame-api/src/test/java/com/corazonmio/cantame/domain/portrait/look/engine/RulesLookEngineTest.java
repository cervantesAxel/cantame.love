package com.corazonmio.cantame.domain.portrait.look.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;
import com.corazonmio.cantame.domain.portrait.look.SeedCatalog;
import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.portrait.look.enums.StyleFamily;

/* The rules against the real seed of the catalog (V7), so a change in a weight shows up here */
class RulesLookEngineTest {

    private final SeedCatalog seed = SeedCatalog.fromMigration();
    private final RulesLookEngine engine = new RulesLookEngine(seed);

    private static int counter = 0;

    private static SongRef song(String genre) {
        return song("Artist " + (++counter), genre);
    }

    private static SongRef song(String artist, String genre) {
        return new SongRef(SongProvider.ITUNES, String.valueOf(++counter), "Song " + counter, artist, null, genre);
    }

    private static List<SongRef> songs(int count, String genre) {
        return IntStream.range(0, count).mapToObj(i -> song(genre)).toList();
    }

    private PortraitLook look(List<SongRef> songs) {
        return engine.resolve(songs).orElseThrow();
    }

    private static String id(PortraitLook look, LookSlot slot) {
        return look.itemIn(slot) == null ? null : look.itemIn(slot).getLookItemId();
    }

    private static List<LookSlot> extras(PortraitLook look) {
        return java.util.Arrays.stream(LookSlot.values())
                .filter(slot -> !slot.isRequired() && look.itemIn(slot) != null).toList();
    }

    @Test
    void withoutAnySignalTheFigureWearsPlainClothesAndNoExtras() {
        PortraitLook look = look(List.of(song("Bandas sonoras"), song((String) null), song("Infantil")));

        assertThat(id(look, LookSlot.SHIRT)).isEqualTo("shirt.tee-white");
        assertThat(id(look, LookSlot.BOTTOM)).isEqualTo("bottom.jeans");
        assertThat(id(look, LookSlot.SHOES)).isEqualTo("shoes.sneakers");
        assertThat(id(look, LookSlot.TONE)).isEqualTo("tone.medium");
        assertThat(extras(look)).isEmpty();
    }

    @Test
    void aFigureOfOneStyleWearsThatStyleAndOneExtra() {
        PortraitLook look = look(songs(5, "Alternativa y rock en español"));

        assertThat(id(look, LookSlot.SHIRT)).isEqualTo("shirt.band-tee");
        assertThat(id(look, LookSlot.BOTTOM)).isEqualTo("bottom.ripped-jeans");
        assertThat(id(look, LookSlot.SHOES)).isEqualTo("shoes.boots");
        assertThat(extras(look)).containsExactly(LookSlot.OUTERWEAR);
        assertThat(id(look, LookSlot.OUTERWEAR)).isEqualTo("outerwear.leather-black");
    }

    @Test
    void regionalMusicPutsOnTheSombreroBeforeAnythingElseOfTheSameScore() {
        PortraitLook look = look(songs(4, "Música mexicana"));

        assertThat(id(look, LookSlot.SHIRT)).isEqualTo("shirt.western");
        assertThat(id(look, LookSlot.BOTTOM)).isEqualTo("bottom.charro-pants");
        // charro jacket, sombrero and belt buckle all suit it; one extra only, and the tie goes to the earlier place
        assertThat(extras(look)).containsExactly(LookSlot.HEAD_ACCESSORY);
        assertThat(id(look, LookSlot.HEAD_ACCESSORY)).isEqualTo("head_accessory.sombrero");
    }

    @Test
    void twoStylesGiveTwoExtras() {
        List<SongRef> mixed = new ArrayList<>(songs(3, "Rock"));
        mixed.addAll(songs(3, "Urbano latino"));

        PortraitLook look = look(mixed);

        // Which two depends on the catalog (V12 has items that suit both styles at once), so what is checked is the rule:
        // two styles, two extras, and each one suits at least one of the two styles
        assertThat(extras(look)).hasSize(2);
        for (LookSlot slot : extras(look)) {
            assertThat(look.itemIn(slot).weightFor(StyleFamily.ROCK) + look.itemIn(slot).weightFor(StyleFamily.URBANO))
                    .as(id(look, slot)).isPositive();
        }
    }

    @Test
    void threeStylesGiveThreeExtras() {
        List<SongRef> mixed = new ArrayList<>(songs(2, "Rock"));
        mixed.addAll(songs(2, "Hip-Hop/Rap"));
        mixed.addAll(songs(2, "Música mexicana"));

        assertThat(extras(look(mixed))).hasSize(3);
    }

    @Test
    void aStyleBelowItsShareGivesNoExtraOfItsOwn() {
        List<SongRef> mostlyRock = new ArrayList<>(songs(9, "Rock"));
        mostlyRock.add(song("Pop"));   // 10%: below the 15% a style needs

        assertThat(extras(look(mostlyRock))).hasSize(1);
    }

    @Test
    void anArtistThatRepeatsWeighsMore() {
        List<SongRef> songs = List.of(
                song("Same Artist", "Rock"), song("Same Artist", "Rock"),
                song("Other 1", "Urbano latino"), song("Other 2", "Urbano latino"));

        Map<StyleFamily, Double> shares = RulesLookEngine.sharesOf(songs);

        assertThat(shares.get(StyleFamily.ROCK)).isEqualTo(0.6, org.assertj.core.data.Offset.offset(1e-9));
        assertThat(shares.get(StyleFamily.URBANO)).isEqualTo(0.4, org.assertj.core.data.Offset.offset(1e-9));
        assertThat(RulesLookEngine.sharesOf(songs).values().stream().mapToDouble(Double::doubleValue).sum())
                .isEqualTo(1.0, org.assertj.core.data.Offset.offset(1e-9));
    }

    @Test
    void theSameArtistWithADifferentSpellingIsTheSameArtist() {
        List<SongRef> songs = List.of(song("Peso Pluma", "Música mexicana"), song(" peso pluma ", "Música mexicana"),
                song("Bad Bunny", "Urbano latino"));

        // regional: 1.5 + 1.5 = 3, urbano: 1 -> 75% / 25%
        assertThat(RulesLookEngine.sharesOf(songs).get(StyleFamily.REGIONAL_MX))
                .isEqualTo(0.75, org.assertj.core.data.Offset.offset(1e-9));
    }

    @Test
    void theSameSongsAlwaysGiveTheSameFigureInAnyOrder() {
        List<SongRef> songs = new ArrayList<>(songs(3, "Rock"));
        songs.addAll(songs(3, "Urbano latino"));
        songs.addAll(songs(2, "Pop"));

        PortraitLook first = look(songs);
        for (int i = 0; i < 20; i++) {
            Collections.shuffle(songs);
            PortraitLook again = look(songs);
            for (LookSlot slot : LookSlot.values()) {
                assertThat(id(again, slot)).as(slot.name()).isEqualTo(id(first, slot));
            }
        }
    }

    @Test
    void itCannotDecideWhenThePlaceThatMustBeFilledHasNothing() {
        RulesLookEngine withoutShoes = new RulesLookEngine(seed.withoutSlot(LookSlot.SHOES));

        assertThat(withoutShoes.resolve(songs(3, "Rock"))).isEqualTo(Optional.empty());
    }

    @Test
    void everyItemOfTheLookBelongsToItsPlace() {
        // PortraitLook refuses an item in the wrong place, so building every combination proves the choices fit
        for (String genre : List.of("Rock", "Pop", "Urbano latino", "Música mexicana", "Hip-Hop/Rap", "Baladas",
                "Electrónica", "Clásica", "Bandas sonoras")) {
            assertThat(engine.resolve(songs(3, genre))).as(genre).isPresent();
        }
    }

    @Test
    void theVersionIsPositive() {
        assertThat(engine.version()).isPositive();
    }
}
