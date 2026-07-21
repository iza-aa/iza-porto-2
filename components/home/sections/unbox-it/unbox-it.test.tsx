import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UnboxIt } from "./unbox-it";

describe("UnboxIt", () => {
  it("renders the heading and a CTA into the studio", () => {
    const { container } = render(<UnboxIt />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Unbox it." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open your box" })).toHaveAttribute(
      "href",
      "/studio",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s5-root",
      "home-s5-heading",
      "home-s5-subhead",
      "home-s5-flap-left",
      "home-s5-flap-right",
      "home-s5-cta",
    ]);
  });
});
