import { describe, expect, it } from "vitest";

import { COLOR_TOKENS, contrastRatio } from "./design-tokens";

describe("TYPEFIELD color tokens", () => {
  it("keeps primary copy above WCAG AA on paper", () => {
    expect(contrastRatio(COLOR_TOKENS.ink, COLOR_TOKENS.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(COLOR_TOKENS.inkSoft, COLOR_TOKENS.paper)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps paper copy above WCAG AA on signal red", () => {
    expect(
      contrastRatio(COLOR_TOKENS.paperRaised, COLOR_TOKENS.signal),
    ).toBeGreaterThanOrEqual(4.5);
  });
});
