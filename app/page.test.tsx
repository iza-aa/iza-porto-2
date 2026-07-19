import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page shell", () => {
  it("introduces TYPEFIELD and links to the studio", () => {
    render(<Page />);

    expect(screen.getByRole("link", { name: "TYPEFIELD" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      screen.getByRole("heading", { name: "Every image has a language." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create yours" })).toHaveAttribute(
      "href",
      "/create",
    );
  });
});
