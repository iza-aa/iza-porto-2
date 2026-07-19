import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import CreatePage from "./page";

describe("create page", () => {
  it("presents the local typography studio", () => {
    render(<CreatePage />);

    expect(
      screen.getByRole("heading", { name: "Rewrite your image." }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Choose image")).toBeInTheDocument();
  });
});
