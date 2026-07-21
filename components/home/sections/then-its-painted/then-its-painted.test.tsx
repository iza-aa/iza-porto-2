import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThenItsPainted } from "./then-its-painted";

describe("ThenItsPainted", () => {
  it("renders the heading, the blank shape, and a draggable swatch", () => {
    const { container } = render(<ThenItsPainted />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Pick up the paint." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "A blank figure waiting to be painted" }),
    ).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s3-root",
      "home-s3-heading",
      "home-s3-subhead",
      "home-s3-shape",
      "home-s3-fill",
      "home-s3-swatch",
    ]);
  });
});
