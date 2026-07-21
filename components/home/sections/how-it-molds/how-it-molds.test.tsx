import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HowItMolds } from "./how-it-molds";

describe("HowItMolds", () => {
  it("renders the heading, subhead, starting label, and the cycling shape", () => {
    const { container } = render(<HowItMolds />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Choose a mold." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Four base proportions. Infinite variations from each one."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "A cycling preview of the four mold shapes" }),
    ).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s2-root", "home-s2-heading", "home-s2-subhead", "home-s2-label", "home-s2-shape"]);
  });
});
