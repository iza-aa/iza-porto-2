import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("studio placeholder page", () => {
  it("honestly states the generator is still being built, with a way back home", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", { level: 1, name: "The generator is being molded." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to IZA BLANK" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
