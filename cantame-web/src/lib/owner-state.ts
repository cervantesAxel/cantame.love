export type OwnerPhase = "receiving" | "preparing";

/**
 * What the owner's page says while the serenade is still sealed: its title is the state, so the count and the wait
 * are never said twice. Receiving talks about what has arrived and invites more; once dedications are closed there is
 * nothing to ask for, only what is waiting.
 */
export function ownerTitleKey(phase: OwnerPhase, count: number): string {
  if (phase === "receiving") return count > 0 ? "dashboard.owner.title.sealed" : "dashboard.owner.title.first";
  return count > 0 ? "dashboard.owner.title.waiting" : "dashboard.owner.title.none";
}
