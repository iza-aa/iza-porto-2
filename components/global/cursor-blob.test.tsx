import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CursorBlob } from "./cursor-blob";

describe("CursorBlob", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is hidden from assistive tech and does not render when reduced motion is preferred", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<CursorBlob />);

    expect(container.querySelector('[data-gsap="global-cursor-blob"]')).toBeNull();
  });

  it("renders an aria-hidden dot when motion is allowed", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }));

    const { container } = render(<CursorBlob />);
    const dot = container.querySelector('[data-gsap="global-cursor-blob"]');

    expect(dot).not.toBeNull();
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});
