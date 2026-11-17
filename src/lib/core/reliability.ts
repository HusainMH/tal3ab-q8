/**
 * PRD R2 / A4: reliability badge, e.g. "Reliable — 95% attendance".
 * Only matches where the organiser confirmed attendance count.
 */

export type ReliabilityTier = "new" | "reliable" | "ok" | "low";

/** Fewer confirmed matches than this → "new player", no percentage shown yet. */
export const MIN_MATCHES_FOR_SCORE = 3;

export function reliability(attended: number, noShows: number) {
  const total = attended + noShows;
  if (total < MIN_MATCHES_FOR_SCORE) return { percent: null, tier: "new" as ReliabilityTier };
  const percent = Math.round((attended / total) * 100);
  const tier: ReliabilityTier = percent >= 90 ? "reliable" : percent >= 75 ? "ok" : "low";
  return { percent, tier };
}
