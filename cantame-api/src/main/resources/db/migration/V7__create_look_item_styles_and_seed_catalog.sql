-- What each item suits, and the first catalog. The rules (RulesLookEngine) choose clothes by how well an item suits the
-- styles of the songs, so every item says, for each style it has to do with, how much (1 = a little, 10 = made for it).
--
-- Like look_items, these rows are added by migrations and never deleted. Changing a weight or adding an item changes
-- what figures come out, so it needs a new RulesLookEngine.VERSION: frozen looks keep the version they were made with.
--
-- An item with NEUTRAL suits everybody a little: it is what is worn when there is no signal. Every place that must
-- always be filled (shirt, bottom, shoes, tone) needs at least one, or the rules cannot decide a figure.

CREATE TABLE look_item_styles (
    look_item_id TEXT    NOT NULL REFERENCES look_items (look_item_id),
    style_family TEXT    NOT NULL,
    weight       INTEGER NOT NULL,
    PRIMARY KEY (look_item_id, style_family),
    -- Keep in step with the StyleFamily enum
    CONSTRAINT ck_look_item_styles_family
        CHECK (style_family IN ('ROCK', 'POP', 'URBANO', 'REGIONAL_MX', 'HIPHOP', 'BALADA', 'ELECTRONICA', 'CLASICO', 'NEUTRAL')),
    CONSTRAINT ck_look_item_styles_weight
        CHECK (weight BETWEEN 1 AND 10)
);

INSERT INTO look_items (look_item_id, slot) VALUES
    ('tone.dark',                     'TONE'),
    ('tone.light',                    'TONE'),
    ('tone.medium',                   'TONE'),
    ('shirt.band-tee',                'SHIRT'),
    ('shirt.dress-shirt',             'SHIRT'),
    ('shirt.hoodie',                  'SHIRT'),
    ('shirt.sparkle',                 'SHIRT'),
    ('shirt.tee-white',               'SHIRT'),
    ('shirt.western',                 'SHIRT'),
    ('outerwear.blazer',              'OUTERWEAR'),
    ('outerwear.bomber',              'OUTERWEAR'),
    ('outerwear.charro-jacket',       'OUTERWEAR'),
    ('outerwear.leather-black',       'OUTERWEAR'),
    ('bottom.charro-pants',           'BOTTOM'),
    ('bottom.jeans',                  'BOTTOM'),
    ('bottom.joggers',                'BOTTOM'),
    ('bottom.ripped-jeans',           'BOTTOM'),
    ('bottom.slacks',                 'BOTTOM'),
    ('shoes.boots',                   'SHOES'),
    ('shoes.dress',                   'SHOES'),
    ('shoes.platform',                'SHOES'),
    ('shoes.sneakers',                'SHOES'),
    ('head_accessory.cap',            'HEAD_ACCESSORY'),
    ('head_accessory.headphones',     'HEAD_ACCESSORY'),
    ('head_accessory.sombrero',       'HEAD_ACCESSORY'),
    ('head_accessory.sunglasses',     'HEAD_ACCESSORY'),
    ('body_accessory.belt-buckle',    'BODY_ACCESSORY'),
    ('body_accessory.chain',          'BODY_ACCESSORY'),
    ('body_accessory.guitar',         'BODY_ACCESSORY'),
    ('body_accessory.scarf',          'BODY_ACCESSORY');

INSERT INTO look_item_styles (look_item_id, style_family, weight) VALUES
    -- Tone: for now the same figure for everybody, until the owner can choose it
    ('tone.medium',                'NEUTRAL',     10),
    ('tone.light',                 'NEUTRAL',      5),
    ('tone.dark',                  'NEUTRAL',      5),
    -- Shirt
    ('shirt.tee-white',            'NEUTRAL',      6),
    ('shirt.band-tee',             'ROCK',         9),
    ('shirt.western',              'REGIONAL_MX',  9),
    ('shirt.hoodie',               'URBANO',       8),
    ('shirt.hoodie',               'HIPHOP',       8),
    ('shirt.dress-shirt',          'BALADA',       9),
    ('shirt.dress-shirt',          'CLASICO',      8),
    ('shirt.sparkle',              'POP',          9),
    ('shirt.sparkle',              'ELECTRONICA',  8),
    -- Outerwear: an extra, so no NEUTRAL
    ('outerwear.leather-black',    'ROCK',        10),
    ('outerwear.leather-black',    'POP',          4),
    ('outerwear.charro-jacket',    'REGIONAL_MX', 10),
    ('outerwear.bomber',           'URBANO',       8),
    ('outerwear.bomber',           'HIPHOP',       8),
    ('outerwear.blazer',           'CLASICO',     10),
    ('outerwear.blazer',           'BALADA',       8),
    -- Bottom
    ('bottom.jeans',               'NEUTRAL',      6),
    ('bottom.jeans',               'REGIONAL_MX',  4),
    ('bottom.ripped-jeans',        'ROCK',         9),
    ('bottom.ripped-jeans',        'POP',          5),
    ('bottom.charro-pants',        'REGIONAL_MX', 10),
    ('bottom.joggers',             'URBANO',       8),
    ('bottom.joggers',             'HIPHOP',       8),
    ('bottom.joggers',             'ELECTRONICA',  5),
    ('bottom.slacks',              'CLASICO',      9),
    ('bottom.slacks',              'BALADA',       8),
    -- Shoes
    ('shoes.sneakers',             'NEUTRAL',      6),
    ('shoes.sneakers',             'URBANO',       6),
    ('shoes.sneakers',             'HIPHOP',       8),
    ('shoes.boots',                'ROCK',         8),
    ('shoes.boots',                'REGIONAL_MX',  9),
    ('shoes.dress',                'CLASICO',      9),
    ('shoes.dress',                'BALADA',       8),
    ('shoes.platform',             'POP',          8),
    ('shoes.platform',             'ELECTRONICA',  7),
    -- Head accessory: an extra
    ('head_accessory.sombrero',    'REGIONAL_MX', 10),
    ('head_accessory.cap',         'URBANO',       8),
    ('head_accessory.cap',         'HIPHOP',       9),
    ('head_accessory.sunglasses',  'POP',          8),
    ('head_accessory.sunglasses',  'ROCK',         7),
    ('head_accessory.sunglasses',  'ELECTRONICA',  6),
    ('head_accessory.headphones',  'ELECTRONICA', 10),
    ('head_accessory.headphones',  'HIPHOP',       5),
    -- Body accessory: an extra
    ('body_accessory.chain',       'HIPHOP',      10),
    ('body_accessory.chain',       'URBANO',       9),
    ('body_accessory.guitar',      'ROCK',         9),
    ('body_accessory.guitar',      'BALADA',       5),
    ('body_accessory.scarf',       'CLASICO',      8),
    ('body_accessory.scarf',       'BALADA',       7),
    ('body_accessory.belt-buckle', 'REGIONAL_MX',  9);
