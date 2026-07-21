import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents the IZA BLANK nav and hero", () => {
    render(<Page />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Every figure starts as a blank." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "The Blank" })).toBeInTheDocument();
  });
});
