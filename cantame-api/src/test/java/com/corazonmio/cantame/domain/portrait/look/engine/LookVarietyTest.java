package com.corazonmio.cantame.domain.portrait.look.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.portrait.look.SeedCatalog;
import com.corazonmio.cantame.domain.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.portrait.look.enums.StyleFamily;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

/*
 * The catalog is only worth having if the rules reach it. These do not pin any figure down: they check that there is
 * enough to dress every style and that no item is dead weight, one that no mix of songs can ever put on a figure.
 * The rules stay deterministic: variety comes from the mix of styles, never from chance.
 */
class LookVarietyTest {

    /* A genre, as the provider writes it, that the rules read as each style */
    private static final Map<StyleFamily, String> GENRE = new EnumMap<>(StyleFamily.class);

    static {
        GENRE.put(StyleFamily.ROCK, "Rock");
        GENRE.put(StyleFamily.POP, "Pop");
        GENRE.put(StyleFamily.URBANO, "Urbano latino");
        GENRE.put(StyleFamily.REGIONAL_MX, "Música mexicana");
        GENRE.put(StyleFamily.HIPHOP, "Hip-Hop/Rap");
        GENRE.put(StyleFamily.BALADA, "Baladas");
        GENRE.put(StyleFamily.ELECTRONICA, "Electrónica");
        GENRE.put(StyleFamily.CLASICO, "Clásica");
    }

    private static final List<StyleFamily> STYLES = new ArrayList<>(GENRE.keySet());

    private final SeedCatalog seed = SeedCatalog.fromMigration();
    private final RulesLookEngine engine = new RulesLookEngine(seed);

    private static int counter = 0;

    /* Ten songs split as asked, each by a different artist so that no artist weighs extra */
    private static List<SongRef> songs(Map<StyleFamily, Integer> split) {
        List<SongRef> songs = new ArrayList<>();
        split.forEach((style, count) -> IntStream.range(0, count).forEach(i -> {
            counter++;
            songs.add(new SongRef(SongProvider.ITUNES, String.valueOf(counter), "Song " + counter, "Artist " + counter, null, GENRE.get(style)));
        }));
        return songs;
    }

    private static Map<StyleFamily, Integer> split(Object... styleAndCount) {
        Map<StyleFamily, Integer> split = new EnumMap<>(StyleFamily.class);
        for (int i = 0; i < styleAndCount.length; i += 2) {
            split.put((StyleFamily) styleAndCount[i], (Integer) styleAndCount[i + 1]);
        }
        return split;
    }

    /* Every mix worth asking: each style alone, every pair in three proportions, every trio with one leading */
    private List<Map<StyleFamily, Integer>> mixes() {
        List<Map<StyleFamily, Integer>> mixes = new ArrayList<>();
        for (StyleFamily a : STYLES) {
            mixes.add(split(a, 10));
            for (StyleFamily b : STYLES) {
                if (a.ordinal() < b.ordinal()) {
                    mixes.add(split(a, 5, b, 5));
                    mixes.add(split(a, 7, b, 3));
                    mixes.add(split(a, 3, b, 7));
                }
                for (StyleFamily c : STYLES) {
                    if (a.ordinal() < b.ordinal() && b.ordinal() < c.ordinal()) {
                        mixes.add(split(a, 4, b, 3, c, 3));
                        mixes.add(split(a, 3, b, 4, c, 3));
                        mixes.add(split(a, 3, b, 3, c, 4));
                    }
                }
            }
        }
        return mixes;
    }

    @Test
    void everyStyleHasMoreThanThreeItemsToWear() {
        for (StyleFamily style : STYLES) {
            long items = seed.items().stream().filter(item -> item.weightFor(style) > 0).count();
            assertThat(items).as(style.name()).isGreaterThan(3);
        }
    }

    @Test
    void everyStyleHasMoreThanOneShirtBottomAndShoeSoItsOwnClothesCanDiffer() {
        for (StyleFamily style : STYLES) {
            for (LookSlot slot : List.of(LookSlot.SHIRT, LookSlot.BOTTOM, LookSlot.SHOES)) {
                long items = seed.items().stream().filter(item -> item.getSlot() == slot && item.weightFor(style) > 0).count();
                assertThat(items).as(style + " " + slot).isGreaterThanOrEqualTo(2);
            }
        }
    }

    @Test
    void noItemIsDeadWeight() {
        Set<String> worn = new HashSet<>();
        for (Map<StyleFamily, Integer> mix : mixes()) {
            PortraitLook look = engine.resolve(songs(mix)).orElseThrow();
            for (LookSlot slot : LookSlot.values()) {
                LookItem item = look.itemIn(slot);
                if (item != null) {
                    worn.add(item.getLookItemId());
                }
            }
        }
        // No signal at all is the one case that wears the plain items
        PortraitLook plain = engine.resolve(List.of()).orElseThrow();
        for (LookSlot slot : LookSlot.values()) {
            if (plain.itemIn(slot) != null) {
                worn.add(plain.itemIn(slot).getLookItemId());
            }
        }

        // The skin tone is the same for everybody until the owner can choose it, so the other two are expected to stay out
        Set<String> never = new TreeSet<>();
        seed.items().stream().filter(item -> item.getSlot() != LookSlot.TONE)
                .map(LookItem::getLookItemId).filter(id -> !worn.contains(id)).forEach(never::add);

        assertThat(never).as("items no mix of songs can put on a figure").isEmpty();
    }

    @Test
    void differentMixesGiveDifferentFigures() {
        Set<String> figures = new HashSet<>();
        List<Map<StyleFamily, Integer>> mixes = mixes();
        for (Map<StyleFamily, Integer> mix : mixes) {
            PortraitLook look = engine.resolve(songs(mix)).orElseThrow();
            StringBuilder key = new StringBuilder();
            for (LookSlot slot : LookSlot.values()) {
                key.append(look.itemIn(slot) == null ? "-" : look.itemIn(slot).getLookItemId()).append('|');
            }
            figures.add(key.toString());
        }
        // Not a figure per mix (the weights are shared), but far from a handful: that is what the catalog is for
        assertThat(figures.size()).isGreaterThan(mixes.size() / 3);
    }
}
