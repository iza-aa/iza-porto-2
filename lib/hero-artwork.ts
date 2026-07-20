export const HERO_ARTWORK = {
  source: "/artworks/hero/typefield-architecture-source.webp",
  composite: "/artworks/hero/typefield-architecture-composite.webp",
  layers: [
    {
      id: "bg",
      src: "/artworks/hero/typefield-architecture-bg.webp",
      hook: "home-s1-layer-bg",
    },
    {
      id: "mid",
      src: "/artworks/hero/typefield-architecture-mid.webp",
      hook: "home-s1-layer-mid",
    },
    {
      id: "fg",
      src: "/artworks/hero/typefield-architecture-fg.webp",
      hook: "home-s1-layer-fg",
    },
  ],
  sourceSize: { width: 2400, height: 1600 },
  focalPosition: {
    desktop: "68% 46%",
    mobile: "70% 46%",
  },
} as const;

export type HeroArtworkLayer = (typeof HERO_ARTWORK.layers)[number];
