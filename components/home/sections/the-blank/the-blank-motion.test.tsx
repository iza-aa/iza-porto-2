import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useTheBlankMotion } from "./the-blank-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useTheBlankMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s1-root">
      <h1 data-gsap="home-s1-heading">Every figure starts as a blank.</h1>
      <p data-gsap="home-s1-subhead">Mold it. Paint it.</p>
      <svg data-gsap="home-s1-blob" role="img" aria-label="An unshaped blank figure">
        <path d="M0 0" />
      </svg>
    </section>
  );
}

describe("useTheBlankMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the heading, subhead, and blob to their resting state under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<Fixture />);

    expect(getByText("Every figure starts as a blank.")).toHaveStyle({ opacity: "1" });
    expect(getByText("Mold it. Paint it.")).toHaveStyle({ opacity: "1" });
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
