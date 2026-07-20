import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DistanceHero } from "./distance-hero";

const EXPECTED_HOOKS = [
  "home-s1-pin",
  "home-s1-layer-bg",
  "home-s1-layer-mid",
  "home-s1-layer-fg",
  "home-s1-headline",
  "home-s1-body",
  "home-s1-cta-primary",
  "home-s1-cta-secondary",
];

describe("DistanceHero", () => {
  it("composes the complete static hero and exact motion-hook contract", () => {
    const { container } = render(<DistanceHero />);

    expect(
      screen.getByRole("region", { name: "Every image has a language." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "A solitary figure and civic architecture rewritten as a field of words, with pale water opening into paper and concrete resolving into dense type.",
      ),
    ).toHaveAttribute("id", "hero-artwork-description");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(EXPECTED_HOOKS);
  });
});
