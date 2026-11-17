/**
 * Money rules. The Kuwaiti dinar has 1000 fils, so we count in whole fils
 * (integers) to avoid computer rounding mistakes like 0.1 + 0.2 = 0.30000004.
 */

export const toFils = (kwd: number) => Math.round(kwd * 1000);
export const toKwd = (fils: number) => fils / 1000;

/** "3.500 KWD" / "٣٫٥٠٠ د.ك." — always 3 decimals, like the Frontend Design boards. */
export function formatKwd(kwd: number, locale: string = "ar") {
  if (locale === "ar") {
    return new Intl.NumberFormat("ar-KW", {
      style: "currency",
      currency: "KWD",
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(kwd);
  }
  const n = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(kwd);
  return `${n} KWD`;
}

/**
 * PRD PY2: each player pays their own share.
 * Rounds UP to the next fils so the organiser is never left short.
 */
export function sharePerPlayer(totalKwd: number, players: number) {
  if (!Number.isInteger(players) || players < 1) throw new Error("players must be a whole number ≥ 1");
  return toKwd(Math.ceil(toFils(totalKwd) / players));
}
