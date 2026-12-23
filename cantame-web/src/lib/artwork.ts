// iTunes puts the size of a cover in its URL (".../100x100bb.jpg") and serves any other size of the same picture.
// The API stores the 100×100 one, so each place asks for the size it really draws instead of stretching it.
const SIZE_IN_URL = /\/\d+x\d+(bb(?:-\d+)?\.[a-z]+)$/i;

/** The cover at `size`×`size` px. A URL that does not carry a size is returned as it came */
function artworkAt(url: string, size: number): string {
  if (!Number.isFinite(size) || size < 1) return url;
  const px = Math.round(size);
  return url.replace(SIZE_IN_URL, `/${px}x${px}$1`);
}

export { artworkAt };
