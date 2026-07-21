import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteNavigation } from "./site-navigation";

describe("SiteNavigation", () => {
  it("renders one named navigation with the IZA BLANK destinations", () => {
    const { container } = render(<SiteNavigation />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "IZA BLANK" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "How It Molds" })).toHaveAttribute(
      "href",
      "#mold",
    );
    expect(
      screen.getByRole("link", { name: "Then It's Painted" }),
    ).toHaveAttribute("href", "#paint");
    expect(screen.getByRole("link", { name: "One of One" })).toHaveAttribute(
      "href",
      "#rarity",
    );
    expect(screen.getByRole("link", { name: "Unbox It" })).toHaveAttribute(
      "href",
      "#unbox",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-nav-root",
      "home-nav-mark",
      "home-nav-indicator",
      "home-nav-link-mold",
      "home-nav-link-paint",
      "home-nav-link-rarity",
      "home-nav-link-unbox",
    ]);
  });
});
