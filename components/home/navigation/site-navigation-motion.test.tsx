import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { moveIndicatorTo, useSiteNavigationMotion } from "./site-navigation-motion";

function stubRect(element: HTMLElement, rect: Partial<DOMRect>) {
  element.getBoundingClientRect = vi.fn(
    () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {}, ...rect }),
  );
}

describe("moveIndicatorTo", () => {
  it("sets the indicator position directly when reduced motion is preferred", () => {
    const root = document.createElement("div");
    const link = document.createElement("a");
    const indicator = document.createElement("span");
    stubRect(root, { left: 10 });
    stubRect(link, { left: 50, width: 80 });

    const setSpy = vi.spyOn(gsap, "set");
    moveIndicatorTo(indicator, root, link, true);

    expect(setSpy).toHaveBeenCalledWith(
      indicator,
      expect.objectContaining({ x: 40, scaleX: 0.8, opacity: 1 }),
    );
    setSpy.mockRestore();
  });

  it("tweens the indicator position when motion is allowed", () => {
    const root = document.createElement("div");
    const link = document.createElement("a");
    const indicator = document.createElement("span");
    stubRect(root, { left: 0 });
    stubRect(link, { left: 120, width: 64 });

    const toSpy = vi.spyOn(gsap, "to");
    moveIndicatorTo(indicator, root, link, false);

    expect(toSpy).toHaveBeenCalledWith(
      indicator,
      expect.objectContaining({ x: 120, scaleX: 0.64, opacity: 1 }),
    );
    toSpy.mockRestore();
  });
});

function NavFixture() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteNavigationMotion(rootRef);

  return (
    <nav ref={rootRef} data-gsap="home-nav-root">
      <a href="#top" data-gsap="home-nav-mark">IZA BLANK</a>
      <span data-gsap="home-nav-indicator" />
      <a href="#mold" data-gsap="home-nav-link-mold">How It Molds</a>
    </nav>
  );
}

describe("useSiteNavigationMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reveals the mark and links immediately under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<NavFixture />);

    expect(getByText("IZA BLANK")).toHaveStyle({ clipPath: "inset(0 0% 0 0)" });
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.({} as never);
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<NavFixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
