import { describe, expect, it } from "vitest";
import { normalizeSearch } from "./directory";

describe("normalizeSearch", () => {
  it("ignores hamza, ta marbuta and capitals", () => {
    expect(normalizeSearch("أوكسجين جيم")).toBe(normalizeSearch("اوكسجين جيم"));
    expect(normalizeSearch("أكاديمية")).toContain(normalizeSearch("اكاديميه"));
    expect(normalizeSearch("Barry's Kuwait")).toContain(normalizeSearch("barrys"));
  });
});
