import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GeneratorStudio } from "./generator-studio";

describe("GeneratorStudio", () => {
  it("renders an accessible empty state and material controls", () => {
    render(<GeneratorStudio />);

    expect(screen.getByLabelText("Choose image")).toHaveAttribute(
      "accept",
      "image/jpeg,image/png,image/webp",
    );
    expect(screen.getByLabelText("Words in your image")).toHaveValue(
      "Every image has a language",
    );
    expect(screen.getByLabelText("Density")).toHaveValue("84");
    expect(screen.getByLabelText("Contrast")).toHaveValue("1.15");
    expect(screen.getByText("Your image stays in your browser.")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Typographic preview. Choose an image to begin.",
      }),
    ).toBeInTheDocument();
  });

  it("shows an inline error for an unsupported file", () => {
    render(<GeneratorStudio />);
    const input = screen.getByLabelText("Choose image");

    fireEvent.change(input, {
      target: { files: [new File(["not an image"], "notes.txt", { type: "text/plain" })] },
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Use a JPG, PNG, or WebP image.",
    );
    expect(input).toHaveAttribute("aria-describedby", "image-upload-error");
  });
});
