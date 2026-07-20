import { describe, expect, it } from "vitest";

import { HERO_ARTWORK } from "./hero-artwork";

describe("HERO_ARTWORK", () => {
  it("defines the registered composite and three depth layers", () => {
    expect(HERO_ARTWORK.source).toBe(
      "/artworks/hero/typefield-source.webp",
    );
    expect(HERO_ARTWORK.composite).toBe(
      "/artworks/hero/typefield-composite.webp",
    );
    expect(HERO_ARTWORK.layers).toEqual([
      {
        id: "bg",
        src: "/artworks/hero/typefield-bg.webp",
        hook: "home-s1-layer-bg",
      },
      {
        id: "mid",
        src: "/artworks/hero/typefield-mid.webp",
        hook: "home-s1-layer-mid",
      },
      {
        id: "fg",
        src: "/artworks/hero/typefield-fg.webp",
        hook: "home-s1-layer-fg",
      },
    ]);
  });

  it("keeps one registered source size and explicit focal positions", () => {
    expect(HERO_ARTWORK.sourceSize).toEqual({ width: 2400, height: 1600 });
    expect(HERO_ARTWORK.focalPosition).toEqual({
      desktop: "68% 46%",
      mobile: "70% 46%",
    });
  });
});
