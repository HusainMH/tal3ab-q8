/**
 * Money rules. The Kuwaiti dinar has 1000 fils, so we count in whole fils
 * (integers) to avoid computer rounding mistakes like 0.1 + 0.2 = 0.30000004.
 */

export const toFils = (kwd: number) => Math.round(kwd * 1000);
export const toKwd = (fils: number) => fils / 1000;

/** "2 د.ك" or "4.500 KWD" — 3 decimals only when needed (PRD §9). */
export function formatKwd(kwd: number, locale: string = "ar") {
  const whole = toFils(kwd) % 1000 === 0;
  return new Intl.NumberFormat(locale === "ar" ? "ar-KW" : "en-KW", {
    style: "currency",
    currency: "KWD",
    minimumFractionDigits: whole ? 0 : 3,
    maximumFractionDigits: 3,
  }).format(kwd);
}

/**
 * PRD PY2: each player pays their own share.
 * Rounds UP to the next fils so the organiser is never left short.
 */
export function sharePerPlayer(totalKwd: number, players: number) {
  if (!Number.isInteger(players) || players < 1) throw new Error("players must be a whole number ≥ 1");
  return toKwd(Math.ceil(toFils(totalKwd) / players));
}
