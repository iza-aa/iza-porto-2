import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ARCHETYPES, useHowItMoldsMotion } from "./how-it-molds-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useHowItMoldsMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s2-root">
      <h2 data-gsap="home-s2-heading">Choose a mold.</h2>
      <p data-gsap="home-s2-subhead">Four base proportions. Infinite variations from each one.</p>
      <span data-gsap="home-s2-label">{ARCHETYPES[0].name}</span>
      <svg role="img" aria-label="A cycling preview of the four mold shapes">
        <path data-gsap="home-s2-shape" d={ARCHETYPES[0].path} />
      </svg>
    </section>
  );
}

describe("ARCHETYPES", () => {
  it("has exactly 4 named silhouettes, each with a non-empty path", () => {
    expect(ARCHETYPES).toHaveLength(4);
    expect(ARCHETYPES.map((archetype) => archetype.name)).toEqual([
      "Chibi",
      "Slender",
      "Chunky",
      "Blob",
    ]);
    ARCHETYPES.forEach((archetype) => {
      expect(archetype.path.length).toBeGreaterThan(10);
    });
  });
});

describe("useHowItMoldsMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the label to the final archetype under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );

    const { getByText } = render(<Fixture />);

    expect(getByText(ARCHETYPES[ARCHETYPES.length - 1].name)).toBeInTheDocument();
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
