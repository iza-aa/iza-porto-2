import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EDITION_LABEL, useNoTwoAlikeMotion } from "./no-two-alike-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useNoTwoAlikeMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s4-root">
      <h2 data-gsap="home-s4-heading">No two alike.</h2>
      <span data-gsap="home-s4-number">No. 000000</span>
    </section>
  );
}

describe("useNoTwoAlikeMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the number straight to the edition label under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<Fixture />);

    expect(getByText(EDITION_LABEL)).toBeInTheDocument();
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
