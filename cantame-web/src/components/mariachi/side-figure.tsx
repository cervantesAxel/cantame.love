import type { Look } from "@/types/portrait";
import { EmptyFigure } from "./empty-figure";
import { MariachiFigure } from "./mariachi-figure";

/**
 * One side of a mariachi: the figure dressed with its songs, or the dashed silhouette while it has none. The list and
 * the editor draw it the same way, so a side never looks different between the two.
 */
function SideFigure({
  look,
  songCount,
  label,
  animate = false,
  className,
}: {
  look: Look | null;
  songCount: number;
  label: string;
  animate?: boolean;
  className?: string;
}) {
  if (songCount === 0 || !look) return <EmptyFigure label={label} className={className} />;
  return <MariachiFigure look={look} label={label} animate={animate} className={className} />;
}

export { SideFigure };
