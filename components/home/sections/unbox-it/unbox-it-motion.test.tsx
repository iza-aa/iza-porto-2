import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useUnboxItMotion } from "./unbox-it-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useUnboxItMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s5-root">
      <h2 data-gsap="home-s5-heading">Unbox it.</h2>
      <div data-gsap="home-s5-flap-left" />
      <div data-gsap="home-s5-flap-right" />
      <a href="/studio" data-gsap="home-s5-cta">Open your box</a>
    </section>
  );
}

describe("useUnboxItMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rests the flaps open and the CTA visible under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<Fixture />);

    expect(getByText("Open your box")).toHaveStyle({ opacity: "1" });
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
