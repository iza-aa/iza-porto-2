import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GeneratorStudio } from "./generator-studio";

const REQUIRED_HOOKS = [
  "studio-preview-stage",
  "studio-preview-empty",
  "studio-preview-canvas",
  "studio-preview-loading",
  "studio-upload-control",
  "studio-upload-input-focus",
  "studio-phrase-control",
  "studio-control-density",
  "studio-control-contrast",
  "studio-control-invert",
  "studio-privacy-note",
];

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
    expect(screen.getByRole("alert")).toHaveAttribute(
      "data-gsap",
      "studio-upload-error",
    );
  });

  it("carries exactly one data-gsap hook for every motion-mapped studio element", () => {
    const { container } = render(<GeneratorStudio />);

    for (const hook of REQUIRED_HOOKS) {
      expect(
        container.querySelectorAll(`[data-gsap="${hook}"]`),
      ).toHaveLength(1);
    }
  });

  describe("with reduced motion preferred", () => {
    beforeEach(() => {
      vi.stubGlobal(
        "matchMedia",
        vi.fn().mockReturnValue({ matches: true } as MediaQueryList),
      );
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("renders every entrance hook already fully visible, with no animation in flight", () => {
      const { container } = render(<GeneratorStudio />);

      const stage = container.querySelector('[data-gsap="studio-preview-stage"]') as HTMLElement;
      const empty = container.querySelector('[data-gsap="studio-preview-empty"]') as HTMLElement;
      const canvas = container.querySelector('[data-gsap="studio-preview-canvas"]') as HTMLElement;
      const loading = container.querySelector('[data-gsap="studio-preview-loading"]') as HTMLElement;

      expect(stage.style.opacity).toBe("1");
      expect(empty.style.opacity).toBe("1");
      expect(canvas.style.opacity).toBe("0");
      expect(loading.style.opacity).toBe("0");
    });
  });
});
