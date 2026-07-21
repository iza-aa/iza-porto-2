import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NoTwoAlike } from "./no-two-alike";

describe("NoTwoAlike", () => {
  it("renders the heading, subhead, and a starting edition number", () => {
    const { container } = render(<NoTwoAlike />);

    expect(
      screen.getByRole("heading", { level: 2, name: "No two alike." }),
    ).toBeInTheDocument();
    expect(screen.getByText("No. 000000")).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s4-root", "home-s4-heading", "home-s4-subhead", "home-s4-number"]);
  });
});
