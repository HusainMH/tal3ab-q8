// Court booking helpers (safe on the server and in the browser).
// Kuwait is always UTC+3 (no daylight saving), so times are built with "+03:00".

export const COURT_SPORTS = ["football", "padel", "basketball", "tennis", "volleyball"] as const;
export type CourtSport = (typeof COURT_SPORTS)[number];
export const isCourtSport = (s: string): s is CourtSport => (COURT_SPORTS as readonly string[]).includes(s);

export const BOOKING_DAYS = 7; // how far ahead players can see

/** "2026-12-26" for today (or +n days) in Kuwait. */
export function kuwaitDay(now: Date, plusDays = 0): string {
  const k = new Date(now.getTime() + 3 * 3600_000 + plusDays * 86400_000);
  return k.toISOString().slice(0, 10);
}

/** The exact moment "day at hour:00" in Kuwait. Hour 24 means midnight at the end of the day. */
export function kuwaitHour(day: string, hour: number): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("bad day");
  const base = new Date(`${day}T00:00:00+03:00`).getTime();
  return new Date(base + hour * 3600_000);
}

export type Slot = { startIso: string; hour: number; busy: boolean; tooSoon: boolean };

/**
 * One-hour slots for a court on a day.
 * busy = someone already has it; tooSoon = starts within 30 minutes (the database refuses those).
 */
export function buildSlots(
  day: string,
  openHour: number,
  closeHour: number,
  busy: { starts_at: string; ends_at: string }[],
  now: Date
): Slot[] {
  const out: Slot[] = [];
  const ranges = busy.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()] as const);
  for (let h = openHour; h < closeHour; h++) {
    const start = kuwaitHour(day, h).getTime();
    const end = start + 3600_000;
    out.push({
      startIso: new Date(start).toISOString(),
      hour: h,
      busy: ranges.some(([s, e]) => s < end && e > start),
      tooSoon: start < now.getTime() + 30 * 60_000,
    });
  }
  return out;
}

/** Human-friendly messages for errors the database raises. */
export const BOOKING_ERRORS = [
  "login_required", "court_not_found", "venue_not_open", "own_venue", "bad_time", "outside_hours",
  "bad_phone", "too_many_requests", "slot_taken", "not_your_booking", "already_decided", "cannot_cancel",
] as const;
export function bookingErrorKey(message: string | undefined): string {
  return BOOKING_ERRORS.find((k) => message?.includes(k)) ?? "generic";
}
