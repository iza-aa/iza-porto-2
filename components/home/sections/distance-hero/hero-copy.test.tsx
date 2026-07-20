import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroCopy } from "./hero-copy";

describe("HeroCopy", () => {
  it("renders the approved message and conversion actions", () => {
    const { container } = render(<HeroCopy />);

    expect(
      screen.getByRole("heading", { name: "Every image has a language." }),
    ).toHaveAttribute("id", "hero-title");
    expect(
      screen.getByText(
        "Rewrite a photograph with your own words, then shape how the light becomes type.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create yours" })).toHaveAttribute(
      "href",
      "/create",
    );
    expect(
      screen.getByRole("link", { name: "See the process" }),
    ).toHaveAttribute("href", "#process");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s1-headline",
      "home-s1-body",
      "home-s1-cta-primary",
      "home-s1-cta-secondary",
    ]);
  });
});
