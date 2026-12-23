import { CoverArt } from "@/components/vinyl/cover-art";

/** Cover of a song: the real one when the catalog has it, otherwise an illustration that is always the same for the same song */
function SongArt({ seed, src, className }: { seed: string; src?: string | null; className?: string }) {
  return <CoverArt seed={seed} src={src ?? undefined} className={className} />;
}

export { SongArt };
