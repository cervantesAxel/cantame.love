package com.corazonmio.cantame.domain.portrait.look.engine;

import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.portrait.look.LookCatalog;
import com.corazonmio.cantame.domain.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.portrait.look.enums.StyleFamily;

import lombok.RequiredArgsConstructor;

/*
 * The rules that turn songs into clothes. A pure function of the songs and the catalog: the same songs always give the
 * same figure, which is what lets an active portrait store nothing and lets a frozen one be compared with today's.
 *
 *  1. Each song says a style through its genre (GenreStyles); a song whose genre means nothing does not count. A song
 *     weighs 1, and 1.5 when its artist appears at least twice among the songs: what is repeated says more.
 *  2. The weights become shares of the total: 60% rock, 40% urbano.
 *  3. The required places (shirt, bottom, shoes, tone) always get the item that suits the shares best. The plain items
 *     carry a small NEUTRAL weight, so they win when there is little signal and lose when there is a lot.
 *  4. The extras (head, outerwear, body accessory) are earned: there are as many as styles with a real share, each
 *     one the best-suited item of its place, and only if it suits well enough. A figure of one style wears one
 *     extra; a mix of three wears three.
 *
 * Ties are broken by item id, never by chance. Everything in this class, the genre rules and the catalog's weights
 * decide what figures come out, so changing any of them needs a new VERSION: frozen looks keep the one they had.
 */
@Component
@RequiredArgsConstructor
public class RulesLookEngine implements PortraitLookEngine {

    /* 2: the catalog grew in V12 (34 items, with weights in several styles), so the same songs can give another figure */
    static final int VERSION = 2;

    /* An artist that appears at least twice makes each of their songs weigh this much */
    static final double REPEATED_ARTIST_WEIGHT = 1.5;
    /* A style needs this share of the songs to give the figure an extra */
    static final double MIN_STYLE_SHARE = 0.15;
    /* An extra must suit the shares at least this well (share x weight / 10, added over the styles) to be worn */
    static final double MIN_EXTRA_SCORE = 0.25;
    /* How much the plain items count, as if this share of the songs were "no style" */
    static final double NEUTRAL_BIAS = 0.25;
    static final double MAX_WEIGHT = 10.0;

    private final LookCatalog catalog;

    @Override
    public int version() {
        return VERSION;
    }

    @Override
    public Optional<PortraitLook> resolve(List<SongRef> songs) {
        Map<StyleFamily, Double> shares = sharesOf(songs);
        Map<LookSlot, List<LookItem>> bySlot = catalog.items().stream()
                .collect(Collectors.groupingBy(LookItem::getSlot));

        Map<LookSlot, LookItem> chosen = new EnumMap<>(LookSlot.class);
        for (LookSlot slot : LookSlot.values()) {
            if (slot.isRequired()) {
                Optional<LookItem> best = best(bySlot.get(slot), item -> score(item, shares, NEUTRAL_BIAS));
                if (best.isEmpty()) {
                    return Optional.empty(); // the catalog has nothing for a place that must be filled
                }
                chosen.put(slot, best.get());
            }
        }

        int extras = (int) shares.values().stream().filter(share -> share >= MIN_STYLE_SHARE).count();
        Function<LookItem, Double> styleOnly = item -> score(item, shares, 0);
        Arrays.stream(LookSlot.values())
                .filter(slot -> !slot.isRequired())
                .map(slot -> best(bySlot.get(slot), styleOnly))
                .flatMap(Optional::stream)
                .filter(item -> styleOnly.apply(item) >= MIN_EXTRA_SCORE)
                .sorted(Comparator.<LookItem>comparingDouble(styleOnly::apply).reversed()
                        .thenComparing(LookItem::getSlot)
                        .thenComparing(LookItem::getLookItemId))
                .limit(extras)
                .forEach(item -> chosen.put(item.getSlot(), item));

        return Optional.of(new PortraitLook(
                chosen.get(LookSlot.HEAD_ACCESSORY),
                chosen.get(LookSlot.SHIRT),
                chosen.get(LookSlot.OUTERWEAR),
                chosen.get(LookSlot.BOTTOM),
                chosen.get(LookSlot.SHOES),
                chosen.get(LookSlot.BODY_ACCESSORY),
                chosen.get(LookSlot.TONE)));
    }

    /* Share of each style among the songs that say one. Empty when no song does. */
    static Map<StyleFamily, Double> sharesOf(List<SongRef> songs) {
        Map<String, Long> perArtist = songs.stream()
                .collect(Collectors.groupingBy(song -> artistKey(song), Collectors.counting()));
        Map<StyleFamily, Double> weights = new EnumMap<>(StyleFamily.class);
        for (SongRef song : songs) {
            GenreStyles.familyOf(song.getGenre()).ifPresent(family -> {
                double weight = perArtist.get(artistKey(song)) >= 2 ? REPEATED_ARTIST_WEIGHT : 1.0;
                weights.merge(family, weight, Double::sum);
            });
        }
        double total = weights.values().stream().mapToDouble(Double::doubleValue).sum();
        Map<StyleFamily, Double> shares = new EnumMap<>(StyleFamily.class);
        weights.forEach((family, weight) -> shares.put(family, weight / total));
        return shares;
    }

    private static String artistKey(SongRef song) {
        return song.getArtist().trim().toLowerCase(Locale.ROOT);
    }

    private static double score(LookItem item, Map<StyleFamily, Double> shares, double neutralBias) {
        double score = neutralBias * item.weightFor(StyleFamily.NEUTRAL) / MAX_WEIGHT;
        for (Map.Entry<StyleFamily, Double> share : shares.entrySet()) {
            score += share.getValue() * item.weightFor(share.getKey()) / MAX_WEIGHT;
        }
        return score;
    }

    /* The item that suits best; of two that suit the same, the one with the smaller id */
    private static Optional<LookItem> best(List<LookItem> items, Function<LookItem, Double> score) {
        if (items == null) {
            return Optional.empty();
        }
        return items.stream().max(Comparator
                .comparingDouble((LookItem item) -> score.apply(item))
                .thenComparing(Comparator.comparing(LookItem::getLookItemId).reversed()));
    }
}
