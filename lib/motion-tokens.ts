export const EASE = {
  enter: "power2.out",
  onScreen: "power2.inOut",
  idle: "sine.inOut",
  elasticSnap: "elastic.out(1, 0.6)",
  springBack: "back.out(1.7)",
} as const;

export const DURATION = {
  quick: 0.3,
  base: 0.4,
  entrance: 0.5,
  reveal: 0.6,
  morph: 0.8,
  paint: 0.9,
  scramble: 1.2,
} as const;

export const INDICATOR_BASE_WIDTH = 100;
