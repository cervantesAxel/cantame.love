import type { Dedication } from "@/types/dedication";

/**
 * The card shapes of the public page. Four of them can carry a message as the headline (featured, message, wave) or
 * need one to make sense; the song's own title is never shown as a quote, so a dedication without a message gets
 * a cover or a compact card instead.
 */
export type CardFormat = "featured" | "message" | "cover" | "bubble" | "wave";

/** Columns of a card in the 12-column grid */
export type CardSpan = 4 | 5 | 6 | 7 | 12;

const LG_SPAN: Record<CardSpan, string> = {
  4: "lg:col-span-4",
  5: "lg:col-span-5",
  6: "lg:col-span-6",
  7: "lg:col-span-7",
  12: "lg:col-span-12",
};

export type PlannedCard = {
  dedication: Dedication;
  format: CardFormat;
  span: CardSpan;
  /** The column classes: the 12-column one from 1024px and, between 768px and 1023px, whether it takes both of the two columns */
  className: string;
};

/**
 * The rows for `count` cards, each one adding up to the 12 columns so the last row is never left half empty:
 * the cycle of five is a 7+5 row and a 4+4+4 row, and what is left over closes with 12, 7+5, or 7+5 and 12, or 7+5 and 6+6.
 */
export function rowsFor(count: number): CardSpan[][] {
  const rows: CardSpan[][] = [];
  let left = count;
  while (left >= 5) {
    rows.push([7, 5], [4, 4, 4]);
    left -= 5;
  }
  if (left === 1) rows.push([12]);
  if (left === 2) rows.push([7, 5]);
  if (left === 3) rows.push([7, 5], [12]);
  if (left === 4) rows.push([7, 5], [6, 6]);
  return rows;
}

const hasMessage = (dedication: Dedication) => Boolean(dedication.message?.trim());

function formatFor(span: CardSpan, position: number, withMessage: boolean): CardFormat {
  switch (span) {
    case 12:
    case 7:
      return withMessage ? "featured" : "cover";
    case 5:
      return withMessage ? "message" : "bubble";
    case 6:
      return position === 0 ? "cover" : withMessage ? "wave" : "bubble";
    case 4:
      if (position === 0) return "cover";
      if (position === 1) return "bubble";
      return withMessage ? "wave" : "cover";
  }
}

/**
 * Which cards take both columns between 768px and 1023px. The wide ones do; a single card that would be left
 * alone in a row (before a wide one, or at the end) takes both so no row has a hole.
 */
function tabletWideFlags(spans: CardSpan[]): boolean[] {
  const wide = spans.map((span) => span === 7 || span === 12);
  let column = 0;
  spans.forEach((_, index) => {
    if (wide[index]) {
      if (column === 1) wide[index - 1] = true;
      column = 0;
    } else {
      column = column === 0 ? 1 : 0;
    }
  });
  if (column === 1) wide[spans.length - 1] = true;
  return wide;
}

/**
 * Lays out the dedications on the public page: the first one that has a message goes first (it is the best
 * opening), the rest keep their order, and each card gets the shape its content allows.
 */
export function planLayout(dedications: Dedication[]): PlannedCard[] {
  const firstWithMessage = dedications.findIndex(hasMessage);
  const ordered =
    firstWithMessage > 0
      ? [dedications[firstWithMessage]!, ...dedications.filter((_, index) => index !== firstWithMessage)]
      : dedications;

  const slots = rowsFor(ordered.length).flatMap((row) => row.map((span, position) => ({ span, position })));
  const tablet = tabletWideFlags(slots.map((slot) => slot.span));

  return ordered.map((dedication, index) => {
    const { span, position } = slots[index]!;
    return {
      dedication,
      format: formatFor(span, position, hasMessage(dedication)),
      span,
      className: `${LG_SPAN[span]}${tablet[index] ? " md:col-span-2" : ""}`,
    };
  });
}
