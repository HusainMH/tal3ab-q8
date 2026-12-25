import { describe, expect, it } from "vitest";
import { bookingErrorKey, buildSlots, kuwaitDay, kuwaitHour } from "./booking";

describe("court booking hours", () => {
  it("knows Kuwait's date even late at night UTC", () => {
    // 22:30 UTC on 25 Dec = 01:30 on 26 Dec in Kuwait
    expect(kuwaitDay(new Date("2026-12-25T22:30:00Z"))).toBe("2026-12-26");
    expect(kuwaitDay(new Date("2026-12-25T10:00:00Z"), 1)).toBe("2026-12-26");
  });

  it("6 PM Kuwait is 3 PM UTC, and hour 24 is midnight", () => {
    expect(kuwaitHour("2026-12-26", 18).toISOString()).toBe("2026-12-26T15:00:00.000Z");
    expect(kuwaitHour("2026-12-26", 24).toISOString()).toBe("2026-12-26T21:00:00.000Z");
  });

  it("builds one slot per opening hour and marks busy ones", () => {
    const slots = buildSlots(
      "2026-12-26",
      16,
      20,
      [{ starts_at: "2026-12-26T15:00:00Z", ends_at: "2026-12-26T16:00:00Z" }], // 6–7 PM taken
      new Date("2026-12-25T12:00:00Z")
    );
    expect(slots.map((s) => s.hour)).toEqual([16, 17, 18, 19]);
    expect(slots.map((s) => s.busy)).toEqual([false, false, true, false]);
    expect(slots.every((s) => !s.tooSoon)).toBe(true);
  });

  it("marks hours that start within 30 minutes as too soon", () => {
    const slots = buildSlots("2026-12-26", 16, 19, [], new Date("2026-12-26T13:45:00Z")); // 4:45 PM Kuwait
    expect(slots.map((s) => s.tooSoon)).toEqual([true, true, false]);
  });

  it("turns database errors into message keys", () => {
    expect(bookingErrorKey('ERROR: slot_taken')).toBe("slot_taken");
    expect(bookingErrorKey("weird")).toBe("generic");
  });
});
