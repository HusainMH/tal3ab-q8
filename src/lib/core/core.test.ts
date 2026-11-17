import { describe, expect, it } from "vitest";
import { calculateRefund, APOLOGY_CREDIT_KWD } from "./refunds";
import { sharePerPlayer, toFils, formatKwd } from "./money";
import { toKuwaitE164 } from "./phone";
import { reliability } from "./reliability";
import { startingPadelLevel, withinLevel } from "./padel-level";

const start = new Date("2026-12-01T18:00:00Z");
const hoursBefore = (h: number) => new Date(start.getTime() - h * 3_600_000);

describe("refund policy (PRD §8)", () => {
  it("player cancels 24h+ before → full refund", () => {
    const r = calculateRefund({ reason: "player_cancelled", paidKwd: 2, startsAt: start, cancelledAt: hoursBefore(24) });
    expect(r.refundKwd).toBe(2);
    expect(r.recordNoShow).toBe(false);
  });
  it("player cancels under 24h → no refund", () => {
    const r = calculateRefund({ reason: "player_cancelled", paidKwd: 2, startsAt: start, cancelledAt: hoursBefore(23.9) });
    expect(r.refundKwd).toBe(0);
  });
  it("late cancel but waiting list filled the spot → full refund", () => {
    const r = calculateRefund({ reason: "player_cancelled", paidKwd: 2, startsAt: start, cancelledAt: hoursBefore(2), spotRefilled: true });
    expect(r.refundKwd).toBe(2);
  });
  it("no-show → no refund + no-show recorded", () => {
    const r = calculateRefund({ reason: "player_no_show", paidKwd: 2, startsAt: start, cancelledAt: start });
    expect(r).toMatchObject({ refundKwd: 0, recordNoShow: true });
  });
  it("organiser cancels → full refund", () => {
    expect(calculateRefund({ reason: "organiser_cancelled", paidKwd: 4.5, startsAt: start, cancelledAt: hoursBefore(1) }).refundKwd).toBe(4.5);
  });
  it("venue cancels → full refund + apology credit", () => {
    const r = calculateRefund({ reason: "venue_cancelled", paidKwd: 4.5, startsAt: start, cancelledAt: hoursBefore(1) });
    expect(r.refundKwd).toBe(4.5);
    expect(r.apologyCreditKwd).toBe(APOLOGY_CREDIT_KWD);
  });
  it("weather/heat → full refund", () => {
    expect(calculateRefund({ reason: "weather_cancelled", paidKwd: 1.25, startsAt: start, cancelledAt: hoursBefore(1) }).refundKwd).toBe(1.25);
  });
});

describe("money", () => {
  it("splits a 25 KWD pitch between 10 players", () => expect(sharePerPlayer(25, 10)).toBe(2.5));
  it("rounds UP to the fils so organiser is never short", () => {
    const share = sharePerPlayer(10, 3); // 3.334
    expect(share).toBe(3.334);
    expect(toFils(share) * 3).toBeGreaterThanOrEqual(toFils(10));
  });
  it("formats like the design boards: 3 decimals, KWD after the number", () => {
    expect(formatKwd(3.5, "en")).toBe("3.500 KWD");
    expect(formatKwd(20, "en")).toBe("20.000 KWD");
    expect(formatKwd(0, "en")).toBe("0.000 KWD");
  });
});

describe("Kuwaiti phone numbers (PRD A1)", () => {
  it.each([
    ["55123456", "+96555123456"],
    ["+965 6612 3456", "+96566123456"],
    ["0096599123456", "+96599123456"],
    ["٥٥١٢٣٤٥٦", "+96555123456"],
    ["41123456", "+96541123456"],
  ])("accepts %s", (input, out) => expect(toKuwaitE164(input)).toBe(out));
  it.each(["2212345", "22123456", "5512345", "+971551234567", "abc"])("rejects %s", (input) =>
    expect(toKuwaitE164(input)).toBeNull()
  );
});

describe("reliability badge (PRD R2)", () => {
  it("new players get no score yet", () => expect(reliability(2, 0).tier).toBe("new"));
  it("19 of 20 attended → 95% reliable", () => expect(reliability(19, 1)).toEqual({ percent: 95, tier: "reliable" }));
  it("low attendance shows low", () => expect(reliability(5, 5).tier).toBe("low"));
});

describe("padel level (PRD PD1/PD2)", () => {
  it("all-beginner answers → level 1", () => expect(startingPadelLevel([0, 0, 0, 0, 0])).toBe(1));
  it("all-advanced answers → level 7", () => expect(startingPadelLevel([3, 3, 3, 3, 3])).toBe(7));
  it("middle answers → middle level", () => expect(startingPadelLevel([2, 1, 2, 1, 2])).toBe(4));
  it("level range check", () => {
    expect(withinLevel(3, 3, 4)).toBe(true);
    expect(withinLevel(5, 3, 4)).toBe(false);
  });
});
