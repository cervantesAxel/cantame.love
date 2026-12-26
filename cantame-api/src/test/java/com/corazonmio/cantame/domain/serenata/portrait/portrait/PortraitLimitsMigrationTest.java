package com.corazonmio.cantame.domain.serenata.portrait.portrait;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;

/*
 * The limits live twice: in PortraitLimits for the friendly errors and in the triggers of the migration as the backstop
 * for requests that arrive at the same moment. Each number in the SQL says which constant it must equal; this test is
 * what notices when one side changes and the other does not.
 */
class PortraitLimitsMigrationTest {

    private static final Pattern LIMIT_IN_SQL =
            Pattern.compile("CONSTANT INTEGER := (\\d+);\\s*-- keep in step with PortraitLimits\\.(\\w+)");

    @Test
    void theNumbersOfTheMigrationAreTheOnesOfTheApplication() throws Exception {
        Map<String, Integer> inSql = new TreeMap<>();
        Matcher matcher = LIMIT_IN_SQL.matcher(migration());
        while (matcher.find()) {
            inSql.put(matcher.group(2), Integer.parseInt(matcher.group(1)));
        }

        // all three are there: deleting the comment does not silence the test
        assertThat(inSql).containsOnlyKeys("MAX_ACTIVE_PORTRAITS", "MAX_OWN_SONGS", "MAX_SONGS_PER_DEVICE");
        for (Map.Entry<String, Integer> limit : inSql.entrySet()) {
            int inJava = (int) PortraitLimits.class.getField(limit.getKey()).get(null);
            assertThat(limit.getValue()).as(limit.getKey()).isEqualTo(inJava);
        }
    }

    @Test
    void theStatesTheServicesTranslateAreTheOnesTheMigrationRaises() throws Exception {
        String sql = migration();

        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.ACTIVE_PORTRAITS_LIMIT + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.OWN_SONGS_LIMIT + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.DEVICE_SONGS_LIMIT + "'");
    }

    @Test
    void theSqlStateIsFoundInTheChainOfCauses() {
        Exception wrapped = new RuntimeException("outer", new IllegalStateException("middle", new SQLException("db", "23L01")));

        assertThat(PortraitSqlState.of(wrapped)).isEqualTo("23L01");
        assertThat(PortraitSqlState.of(new RuntimeException("no sql here"))).isNull();
        assertThat(PortraitSqlState.of(null)).isNull();
    }

    private static String migration() throws IOException {
        try (InputStream in = PortraitLimitsMigrationTest.class.getResourceAsStream("/db/migration/V5__create_portraits.sql")) {
            assertThat(in).as("V5 migration on the classpath").isNotNull();
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }
}
