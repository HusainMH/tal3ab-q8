import { toFils, toKwd } from "./money";

/**
 * PRD §8 — Cancellation and no-show policy (proposed).
 * This is the ONE place the rule lives. Pages, the database robots and receipts
 * all ask this function, so they can never disagree.
 */

export type CancelReason =
  | "player_cancelled"
  | "player_no_show"
  | "organiser_cancelled"
  | "venue_cancelled"
  | "weather_cancelled";

export type RefundInput = {
  reason: CancelReason;
  paidKwd: number;
  startsAt: Date;
  cancelledAt: Date;
  /** For late player cancellations: did someone from the waiting list take the spot? */
  spotRefilled?: boolean;
};

export type RefundResult = {
  refundKwd: number;
  /** Extra credit as an apology (venue cancellations). */
  apologyCreditKwd: number;
  /** Adds a no-show to the player's reliability record. */
  recordNoShow: boolean;
  /** Short code shown to support / used for translated messages. */
  rule: string;
};

/** TODO: confirm with founding team — the PRD says "apology credit" but no amount. */
export const APOLOGY_CREDIT_KWD = 1;
export const FREE_CANCEL_HOURS = 24;

export function calculateRefund(input: RefundInput): RefundResult {
  const full = toKwd(toFils(input.paidKwd));
  const none = { refundKwd: 0, apologyCreditKwd: 0, recordNoShow: false };

  switch (input.reason) {
    case "organiser_cancelled":
      return { ...none, refundKwd: full, rule: "organiser_full_refund" };

    case "venue_cancelled":
      return { ...none, refundKwd: full, apologyCreditKwd: APOLOGY_CREDIT_KWD, rule: "venue_full_refund_plus_credit" };

    case "weather_cancelled":
      return { ...none, refundKwd: full, rule: "weather_full_refund_or_move" };

    case "player_no_show":
      return { ...none, recordNoShow: true, rule: "no_show_no_refund" };

    case "player_cancelled": {
      const hoursBefore = (input.startsAt.getTime() - input.cancelledAt.getTime()) / 3_600_000;
      if (hoursBefore >= FREE_CANCEL_HOURS) return { ...none, refundKwd: full, rule: "early_cancel_full_refund" };
      if (input.spotRefilled) return { ...none, refundKwd: full, rule: "late_cancel_refilled_full_refund" };
      return { ...none, rule: "late_cancel_no_refund" };
    }
  }
}
