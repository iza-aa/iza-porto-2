import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents one value proposition and a path into the creator", () => {
    render(<Page />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Every image has a language." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create yours" })).toHaveAttribute(
      "href",
      "/create",
    );
    expect(
      screen.getByRole("link", { name: "See the process" }),
    ).toHaveAttribute("href", "#process");
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Pixels describe light. Type gives it a voice.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", {
        name: "Pixels describe light. Type gives it a voice.",
      }),
    ).toHaveAttribute("id", "process");

    const headings = screen.getAllByRole("heading");
    expect(headings.map((heading) => heading.textContent)).toEqual([
      "Every image has a language.",
      "Pixels describe light. Type gives it a voice.",
    ]);
  });
});
