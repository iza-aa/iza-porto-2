import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents the full IZA BLANK narrative in order", () => {
    render(<Page />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(headings).toEqual([
      "Every figure starts as a blank.",
      "Choose a mold.",
      "Pick up the paint.",
      "No two alike.",
      "Unbox it.",
    ]);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
