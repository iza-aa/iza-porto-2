import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteNavigation } from "./site-navigation";

describe("SiteNavigation", () => {
  it("renders one named navigation with the approved destinations", () => {
    const { container } = render(<SiteNavigation />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "TYPEFIELD" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "#work",
    );
    expect(screen.getByRole("link", { name: "Process" })).toHaveAttribute(
      "href",
      "#process",
    );
    expect(screen.getByRole("link", { name: "Create" })).toHaveAttribute(
      "href",
      "/create",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-nav-root",
      "home-nav-mark",
      "home-nav-link-work",
      "home-nav-link-process",
      "home-nav-cta",
    ]);
  });
});
