import { describe, expect, it } from "vitest";
import { forumError, hasBlockedWord } from "./forum";

describe("hasBlockedWord", () => {
  it("lets normal banter through", () => {
    expect(hasBlockedWord("فريقكم ما يعرف يلعب، خنت حيلي من الضحك 😂")).toBe(false);
    expect(hasBlockedWord("الحكم ظلمنا والدفاع نايم")).toBe(false);
  });
  it("catches insults aimed at people", () => {
    expect(hasBlockedWord("انت حمار")).toBe(true);
    expect(hasBlockedWord("يا كلب")).toBe(true);
    expect(hasBlockedWord("FUCK this")).toBe(true);
  });
  it("matches whole words only", () => {
    expect(hasBlockedWord("كلبيات")).toBe(false); // not the word on its own
  });
});

describe("forumError", () => {
  it("maps database errors to friendly keys", () => {
    expect(forumError("banned")).toBe("errBanned");
    expect(forumError("thread_closed")).toBe("errClosed");
    expect(forumError("slow_down")).toBe("errSlow");
    expect(forumError("something else")).toBe("errGeneric");
  });
});
