import { describe, expect, it } from "vitest";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";

/** PRD A3: every screen and message exists in both languages. */
function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  );
}

describe("translations", () => {
  it("Arabic and English have exactly the same sentences", () => {
    expect(keys(ar).sort()).toEqual(keys(en).sort());
  });
  it("no sentence is empty", () => {
    const empty = (o: object) => keys(o).filter((k) => k.split(".").reduce((x: any, p) => x[p], o) === "");
    expect(empty(ar)).toEqual([]);
    expect(empty(en)).toEqual([]);
  });
});
