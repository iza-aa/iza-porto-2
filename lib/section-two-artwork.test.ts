import { describe, expect, it } from "vitest";

import { SECTION_TWO_ARTWORK } from "./section-two-artwork";

describe("SECTION_TWO_ARTWORK", () => {
  it("registers the aligned source and typographic field", () => {
    expect(SECTION_TWO_ARTWORK).toEqual({
      source: "/artworks/hero/typefield-architecture-source.webp",
      output: "/artworks/hero/typefield-architecture-composite.webp",
      sourceSize: { width: 2400, height: 1600 },
      initialPosition: 50,
      description:
        "The comparison shows a solitary figure beside civic architecture. The left side is the source photograph and the right side is reconstructed from words.",
    });
  });
});
