package com.corazonmio.cantame.domain.serenata.portrait.look.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.StyleFamily;

class GenreStylesTest {

    // The first eight are what the iTunes MX store really answered for real songs
    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource(delimiter = '|', value = {
            "Música mexicana                    | REGIONAL_MX",
            "Urbano latino                      | URBANO",
            "Música latina                      | POP",
            "Alternativa y rock en español      | ROCK",
            "Hip-Hop/Rap                        | HIPHOP",
            "Rock                               | ROCK",
            "Regional mexicano                  | REGIONAL_MX",
            "Pop latino                         | POP",
            "Reggaeton y hip-hop                | URBANO",
            "Trap latino                        | URBANO",
            "Banda                              | REGIONAL_MX",
            "Electrónica                        | ELECTRONICA",
            "Baladas románticas                 | BALADA",
            "Clásica                            | CLASICO",
            "Jazz                               | CLASICO",
            "K-Pop                              | POP",
            "R&B/Soul                           | HIPHOP",
            "ROCK EN ESPAÑOL                    | ROCK"})
    void aGenreBecomesAStyle(String genre, StyleFamily expected) {
        assertThat(GenreStyles.familyOf(genre)).contains(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = { "Bandas sonoras", "Infantil", "Salsa y tropical", "Podcasts", "   " })
    @NullAndEmptySource
    void aGenreNoRuleKnowsIsNoStyle(String genre) {
        assertThat(GenreStyles.familyOf(genre)).isEqualTo(Optional.empty());
    }

    @ParameterizedTest
    @ValueSource(strings = { "Bandas sonoras" })
    void wholeWordsOnly(String genre) {
        // "bandas" must not be read as "banda": a soundtrack is not regional music
        assertThat(GenreStyles.familyOf(genre)).isEmpty();
    }
}
