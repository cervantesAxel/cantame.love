import { seededRandom } from "./seeded";

/** Bar heights between 0.18 and 1 that look like a song: louder in the middle, never flat */
export function waveformBars(seed: string, count: number): number[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const position = index / Math.max(1, count - 1);
    const envelope = 0.55 + 0.45 * Math.sin(position * Math.PI);
    return Math.min(1, Math.max(0.18, 0.2 + random() * 0.8 * envelope));
  });
}
