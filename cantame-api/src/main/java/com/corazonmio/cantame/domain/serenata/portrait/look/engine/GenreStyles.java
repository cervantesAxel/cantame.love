package com.corazonmio.cantame.domain.serenata.portrait.look.engine;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.StyleFamily;

/*
 * Turns the genre of a song, as its provider wrote it ("Música mexicana", "Alternativa y rock en español"), into one
 * of our styles. The first rule that matches wins, so the order is part of the meaning: "Urbano latino" is URBANO and
 * not POP because URBANO is asked first. A genre that no rule knows ("Bandas sonoras") is no style at all, and the
 * song simply does not count.
 *
 * Words are matched whole ("bandas sonoras" is not "banda"), without accents and ignoring case. Changing any rule
 * changes what figures come out, so it needs a new RulesLookEngine.VERSION.
 */
final class GenreStyles {
    private record Rule(StyleFamily family, Pattern words) {
        Rule(StyleFamily family, String alternatives) {
            this(family, Pattern.compile("\\b(?:" + alternatives + ")\\b"));
        }
    }

    private static final List<Rule> RULES = List.of(
            new Rule(StyleFamily.URBANO, "urban\\w*|reggaet\\w*|trap|dembow|perreo"),
            new Rule(StyleFamily.HIPHOP, "hip[ -]?hop|rap|r&b|rnb"),
            new Rule(StyleFamily.REGIONAL_MX, "mexican\\w*|regional\\w*|norten\\w*|banda|corrido\\w*|mariachi|ranchera\\w*|sierren\\w*|grupera|duranguens\\w*"),
            new Rule(StyleFamily.ELECTRONICA, "electr\\w*|dance|house|techno|edm|trance"),
            new Rule(StyleFamily.ROCK, "rock|alternativ\\w*|metal|punk|indie|grunge"),
            new Rule(StyleFamily.BALADA, "balada\\w*|romantic\\w*|bolero\\w*|trova"),
            new Rule(StyleFamily.CLASICO, "clasic\\w*|classical|jazz|blues|soul|oldies|vocal|standards|swing"),
            new Rule(StyleFamily.POP, "pop|latin\\w*"));

    private GenreStyles() {}

    static Optional<StyleFamily> familyOf(String genre) {
        if (genre == null || genre.isBlank()) {
            return Optional.empty();
        }
        String text = Normalizer.normalize(genre, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
        return RULES.stream()
                .filter(rule -> rule.words().matcher(text).find())
                .map(Rule::family)
                .findFirst();
    }
}
