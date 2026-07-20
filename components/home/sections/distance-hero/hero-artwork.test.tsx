import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroArtwork } from "./hero-artwork";

describe("HeroArtwork", () => {
  it("renders a decorative composite and three registered depth layers", () => {
    const { container } = render(<HeroArtwork />);
    const artwork = container.querySelector("[data-hero-artwork]");
    const mobileScrim = container.querySelector("[data-hero-artwork-scrim]");
    const images = container.querySelectorAll("img");

    expect(artwork).toHaveAttribute("aria-hidden", "true");
    expect(mobileScrim).toBeInTheDocument();
    expect(images).toHaveLength(4);
    expect(
      Array.from(images).every((image) => image.getAttribute("alt") === ""),
    ).toBe(true);
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s1-layer-bg",
      "home-s1-layer-mid",
      "home-s1-layer-fg",
    ]);
  });
});
