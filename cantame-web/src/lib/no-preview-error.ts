/** The catalog has no audio clip for this song */
export class NoPreviewError extends Error {
  constructor() {
    super("No preview available");
    this.name = "NoPreviewError";
  }
}
