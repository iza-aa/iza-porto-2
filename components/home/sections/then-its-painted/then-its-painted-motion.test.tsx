import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useThenItsPaintedMotion } from "./then-its-painted-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useThenItsPaintedMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s3-root">
      <h2 data-gsap="home-s3-heading">Pick up the paint.</h2>
      <svg role="img" aria-label="A blank figure waiting to be painted">
        <path data-gsap="home-s3-fill" d="M0 0" style={{ clipPath: "circle(0% at 50% 50%)" }} />
      </svg>
      <span data-gsap="home-s3-swatch" />
    </section>
  );
}

describe("useThenItsPaintedMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reveals the fill immediately under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<Fixture />);
    const fill = container.querySelector('[data-gsap="home-s3-fill"]') as HTMLElement;

    expect(fill).toHaveStyle({ clipPath: "circle(150% at 50% 50%)" });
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

    const { unmount } = render(<Fixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
