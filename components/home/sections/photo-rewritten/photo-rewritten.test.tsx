import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PhotoRewritten } from "./photo-rewritten";

describe("PhotoRewritten", () => {
  it("presents one editorial proof with the complete hook contract", () => {
    const { container } = render(<PhotoRewritten />);
    const section = screen.getByRole("region", {
      name: "Pixels describe light. Type gives it a voice.",
    });

    expect(section).toHaveAttribute("id", "process");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Pixels describe light. Type gives it a voice.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "One photograph, sampled for light and rebuilt as a field of words.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("SOURCE PHOTOGRAPH")).toBeInTheDocument();
    expect(screen.getByText("TYPOGRAPHIC FIELD")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The comparison shows a solitary figure beside civic architecture. The left side is the source photograph and the right side is reconstructed from words.",
      ),
    ).toHaveAttribute("id", "section-two-artwork-description");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s2-headline",
      "home-s2-body",
      "home-s2-frame",
      "home-s2-wipe-handle",
    ]);
  });
});
