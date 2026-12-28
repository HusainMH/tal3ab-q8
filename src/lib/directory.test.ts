import { describe, expect, it } from "vitest";
import { normalizeSearch } from "./directory";

describe("normalizeSearch", () => {
  it("ignores hamza, ta marbuta and capitals", () => {
    expect(normalizeSearch("أوكسجين جيم")).toBe(normalizeSearch("اوكسجين جيم"));
    expect(normalizeSearch("أكاديمية")).toContain(normalizeSearch("اكاديميه"));
    expect(normalizeSearch("Barry's Kuwait")).toContain(normalizeSearch("barrys"));
  });
});

import { distanceKm } from "./directory";

describe("distanceKm", () => {
  it("is zero for the same point", () => {
    expect(distanceKm({ lat: 29.3, lng: 48 }, { lat: 29.3, lng: 48 })).toBe(0);
  });
  it("puts Salmiya about 10 km from Kuwait City", () => {
    const km = distanceKm({ lat: 29.3339, lng: 48.0761 }, { lat: 29.3697, lng: 47.9783 });
    expect(km).toBeGreaterThan(8);
    expect(km).toBeLessThan(12);
  });
});
