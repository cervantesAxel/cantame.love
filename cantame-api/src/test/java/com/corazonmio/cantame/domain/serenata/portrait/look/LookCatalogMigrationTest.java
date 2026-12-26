package com.corazonmio.cantame.domain.serenata.portrait.look;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;
import java.util.EnumSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.serenata.portrait.look.enums.StyleFamily;

/*
 * The seed lives in SQL and the rules in Java, and they must agree. These tests are the ones that notice an item with
 * no style, a style the enum does not know, or a place that must always be filled with nothing to fill it with.
 */
class LookCatalogMigrationTest {

    private final SeedCatalog catalog = SeedCatalog.fromMigration();

    @Test
    void everyIdStartsWithItsSlot() {
        assertThat(catalog.items()).isNotEmpty().allSatisfy(item ->
                assertThat(item.getLookItemId()).startsWith(item.getSlot().name().toLowerCase() + "."));
    }

    @Test
    void everyItemSaysWhatItSuitsAndNothingPointsToAMissingItem() throws Exception {
        assertThat(catalog.items()).allSatisfy(item -> assertThat(item.getStyles()).as(item.getLookItemId()).isNotEmpty());

        Set<String> ids = catalog.items().stream().map(LookItem::getLookItemId).collect(Collectors.toSet());
        Matcher style = Pattern.compile("\\('([a-z_.\\-]+)',\\s*'[A-Z_]+',\\s*\\d+\\)").matcher(SeedCatalog.sql());
        int styles = 0;
        while (style.find()) {
            assertThat(ids).contains(style.group(1));
            styles++;
        }
        assertThat(styles).isEqualTo(catalog.items().stream().mapToInt(item -> item.getStyles().size()).sum());
    }

    @Test
    void everyPlaceThatMustBeFilledHasAPlainItem() {
        for (LookSlot slot : LookSlot.values()) {
            if (slot.isRequired()) {
                assertThat(catalog.items()).as(slot.name())
                        .anyMatch(item -> item.getSlot() == slot && item.weightFor(StyleFamily.NEUTRAL) > 0);
            }
        }
    }

    @Test
    void theExtrasAreNeverPlain() {
        assertThat(catalog.items()).filteredOn(item -> !item.getSlot().isRequired())
                .allSatisfy(item -> assertThat(item.weightFor(StyleFamily.NEUTRAL)).as(item.getLookItemId()).isZero());
    }

    @Test
    void everyStyleHasSomethingToWearInEveryRequiredPlaceOrAtLeastAShirt() {
        for (StyleFamily family : StyleFamily.values()) {
            if (family != StyleFamily.NEUTRAL) {
                assertThat(catalog.items()).as(family.name())
                        .anyMatch(item -> item.getSlot() == LookSlot.SHIRT && item.weightFor(family) > 0);
            }
        }
    }

    @Test
    void theWeightsAreWithinTheRangeTheDatabaseAllows() {
        assertThat(catalog.items()).allSatisfy(item ->
                assertThat(item.getStyles().values()).allMatch(weight -> weight >= 1 && weight <= 10));
    }

    @Test
    void theStylesTheDatabaseAcceptsAreTheOnesOfTheEnum() throws Exception {
        Matcher check = Pattern.compile("style_family IN \\(([^)]*)\\)").matcher(SeedCatalog.sql());
        assertThat(check.find()).isTrue();
        Set<String> inSql = Arrays.stream(check.group(1).split(",")).map(s -> s.trim().replace("'", "")).collect(Collectors.toSet());
        Set<String> inJava = EnumSet.allOf(StyleFamily.class).stream().map(Enum::name).collect(Collectors.toSet());
        assertThat(inSql).isEqualTo(inJava);
    }
}
