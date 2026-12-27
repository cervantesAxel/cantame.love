package com.corazonmio.cantame.domain.portrait.portrait;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

/*
 * The limits live twice: in PortraitLimits for the friendly errors and in the triggers of the migration as the backstop
 * for requests that arrive at the same moment. Each number in the SQL says which constant it must equal; this test is
 * what notices when one side changes and the other does not. A migration that replaces a function (V8 did it for the
 * active portraits) overrides the number of the earlier ones, so the migrations are read in order and the last wins.
 */
class PortraitLimitsMigrationTest {

    private static final Pattern LIMIT_IN_SQL =
            Pattern.compile("CONSTANT INTEGER := (\\d+);\\s*-- keep in step with PortraitLimits\\.(\\w+)");

    @Test
    void theNumbersOfTheMigrationAreTheOnesOfTheApplication() throws Exception {
        Map<String, Integer> inSql = new TreeMap<>();
        for (String migration : migrations()) {
            Matcher matcher = LIMIT_IN_SQL.matcher(migration);
            while (matcher.find()) {
                inSql.put(matcher.group(2), Integer.parseInt(matcher.group(1)));
            }
        }

        // all four are there: deleting the comment does not silence the test
        assertThat(inSql).containsOnlyKeys("MAX_ACTIVE_PORTRAITS", "MIN_OWN_SONGS", "MAX_OWN_SONGS",
                "MAX_SONGS_PER_DEVICE");
        for (Map.Entry<String, Integer> limit : inSql.entrySet()) {
            int inJava = (int) PortraitLimits.class.getField(limit.getKey()).get(null);
            assertThat(limit.getValue()).as(limit.getKey()).isEqualTo(inJava);
        }
    }

    @Test
    void theStatesTheServicesTranslateAreTheOnesTheMigrationRaises() throws Exception {
        String sql = String.join("\n", migrations());

        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.ACTIVE_PORTRAITS_LIMIT + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.OWN_SONGS_LIMIT + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.DEVICE_SONGS_LIMIT + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.OWN_SONGS_SEALED + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.NOT_CREATED_YET + "'");
        assertThat(sql).contains("ERRCODE = '" + PortraitSqlState.OWN_SONGS_MISSING + "'");
    }

    @Test
    void theSqlStateIsFoundInTheChainOfCauses() {
        Exception wrapped = new RuntimeException("outer", new IllegalStateException("middle", new SQLException("db", "23L01")));

        assertThat(PortraitSqlState.of(wrapped)).isEqualTo("23L01");
        assertThat(PortraitSqlState.of(new RuntimeException("no sql here"))).isNull();
        assertThat(PortraitSqlState.of(null)).isNull();
    }

    /* Every migration of the application, in the order Flyway applies them */
    private static List<String> migrations() throws IOException {
        Resource[] found = new PathMatchingResourcePatternResolver().getResources("classpath:/db/migration/V*.sql");
        assertThat(found).as("migrations on the classpath").isNotEmpty();
        return Arrays.stream(found)
                .sorted(Comparator.comparingInt(PortraitLimitsMigrationTest::versionOf))
                .map(resource -> {
                    try {
                        return new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
                    } catch (IOException e) {
                        throw new IllegalStateException(e);
                    }
                })
                .toList();
    }

    private static int versionOf(Resource migration) {
        String name = migration.getFilename();
        return Integer.parseInt(name.substring(1, name.indexOf("__")));
    }
}
