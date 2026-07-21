import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";

import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the wordmark and a contentinfo landmark, visible under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText("IZA BLANK")).toBeInTheDocument();
    expect(container.querySelector('[data-gsap="home-footer-root"]')).toHaveStyle({
      opacity: "1",
    });
  });
});
