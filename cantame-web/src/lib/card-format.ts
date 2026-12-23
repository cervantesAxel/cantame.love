/**
 * The five card shapes of the public page. Two rows of the grid use all five (7+5 columns, then 4+4+4),
 * so after five dedications the pattern starts over: with 3 you see the first three, with 12 you see
 * the cycle twice and two more.
 */
export const CARD_FORMATS = ["featured", "message", "cover", "bubble", "wave"] as const;
export type CardFormat = (typeof CARD_FORMATS)[number];

export function cardFormat(index: number): CardFormat {
  return CARD_FORMATS[((index % CARD_FORMATS.length) + CARD_FORMATS.length) % CARD_FORMATS.length]!;
}

/**
 * Columns each card takes in a 12-column grid, so each group of five fills exactly two rows.
 * Between 768px and 1023px the grid has two columns: the wide card takes both, the rest go two by two.
 * (The last class of each is the 12-column one: the test reads it.)
 */
export const CARD_SPAN: Record<CardFormat, string> = {
  featured: "md:col-span-2 lg:col-span-7",
  message: "lg:col-span-5",
  cover: "lg:col-span-4",
  bubble: "lg:col-span-4",
  wave: "lg:col-span-4",
};
