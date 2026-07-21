import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TheBlank } from "./the-blank";

describe("TheBlank", () => {
  it("renders the hero heading, subhead, and labelled blob", () => {
    const { container } = render(<TheBlank />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Every figure starts as a blank.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Mold it. Paint it. Make the one nobody else has."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "An unshaped blank figure" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "The Blank" }),
    ).toHaveAttribute("id", "hero");

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s1-root", "home-s1-heading", "home-s1-subhead", "home-s1-blob"]);
  });
});
