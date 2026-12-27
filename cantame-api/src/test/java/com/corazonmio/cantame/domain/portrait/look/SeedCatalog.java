package com.corazonmio.cantame.domain.portrait.look;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.corazonmio.cantame.domain.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.portrait.look.enums.StyleFamily;

/* The catalog exactly as the migrations write it (V7 and the ones that add items), so tests of the rules use the real weights and not made-up ones */
public final class SeedCatalog implements LookCatalog {

    private static final Pattern ITEM = Pattern.compile("\\('([a-z_.\\-]+)',\\s*'([A-Z_]+)'\\)");
    private static final Pattern STYLE = Pattern.compile("\\('([a-z_.\\-]+)',\\s*'([A-Z_]+)',\\s*(\\d+)\\)");

    private final List<LookItem> items;

    private SeedCatalog(List<LookItem> items) {
        this.items = items;
    }

    /* The migrations that put items in the catalog, in order. A new one that adds clothes goes at the end. */
    private static final List<String> MIGRATIONS = List.of(
            "V7__create_look_item_styles_and_seed_catalog.sql",
            "V12__expand_look_catalog.sql");

    public static String sql() throws IOException {
        StringBuilder all = new StringBuilder();
        for (String name : MIGRATIONS) {
            try (InputStream in = SeedCatalog.class.getResourceAsStream("/db/migration/" + name)) {
                if (in == null) {
                    throw new IllegalStateException(name + " not on the classpath");
                }
                all.append(new String(in.readAllBytes(), StandardCharsets.UTF_8)).append('\n');
            }
        }
        return all.toString();
    }

    public static SeedCatalog fromMigration() {
        try {
            String sql = sql();
            Map<String, LookSlot> slots = new LinkedHashMap<>();
            Matcher item = ITEM.matcher(sql);
            while (item.find()) {
                slots.put(item.group(1), LookSlot.valueOf(item.group(2)));
            }
            Map<String, Map<StyleFamily, Integer>> styles = new LinkedHashMap<>();
            Matcher style = STYLE.matcher(sql);
            while (style.find()) {
                styles.computeIfAbsent(style.group(1), id -> new EnumMap<>(StyleFamily.class))
                        .put(StyleFamily.valueOf(style.group(2)), Integer.parseInt(style.group(3)));
            }
            List<LookItem> items = new ArrayList<>();
            slots.forEach((id, slot) -> items.add(new LookItem(id, slot, styles.getOrDefault(id, Map.of()))));
            return new SeedCatalog(items);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    public SeedCatalog without(String itemId) {
        return new SeedCatalog(items.stream().filter(item -> !item.getLookItemId().equals(itemId)).toList());
    }

    public SeedCatalog withoutSlot(LookSlot slot) {
        return new SeedCatalog(items.stream().filter(item -> item.getSlot() != slot).toList());
    }

    @Override
    public List<LookItem> items() {
        return items;
    }
}
