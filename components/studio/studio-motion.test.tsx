import { render } from "@testing-library/react";
import gsap from "gsap";
import { StrictMode, useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { prefersReducedMotion, useStudioMotion } from "./studio-motion";

function Harness() {
  const rootRef = useRef<HTMLElement | null>(null);
  useStudioMotion({ rootRef, phase: "empty", hasError: false });

  return (
    <section ref={rootRef}>
      <div data-gsap="studio-preview-stage" />
      <div data-gsap="studio-preview-empty" />
      <div data-gsap="studio-preview-canvas" />
      <div data-gsap="studio-preview-loading" />
      <div data-gsap="studio-upload-control" />
      <div data-gsap="studio-phrase-control" />
      <div data-gsap="studio-control-density" />
      <div data-gsap="studio-control-contrast" />
      <div data-gsap="studio-control-invert" />
      <div data-gsap="studio-privacy-note" />
    </section>
  );
}

describe("prefersReducedMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns false when matchMedia is unavailable", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("reads matches from matchMedia when available", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: true } as MediaQueryList),
    );
    expect(prefersReducedMotion()).toBe(true);
  });
});

describe("useStudioMotion", () => {
  it("reverts every gsap.context it creates on unmount, safe under Strict Mode remount", () => {
    type ContextFn = typeof gsap.context;
    const revertSpies: ReturnType<typeof vi.fn>[] = [];
    const realContext = gsap.context.bind(gsap) as ContextFn;

    const spy = vi
      .spyOn(gsap, "context")
      .mockImplementation(((...args: Parameters<ContextFn>) => {
        const ctx = realContext(...args);
        const revertSpy = vi.fn(ctx.revert.bind(ctx));
        ctx.revert = revertSpy;
        revertSpies.push(revertSpy);
        return ctx;
      }) as ContextFn);

    const { unmount } = render(
      <StrictMode>
        <Harness />
      </StrictMode>,
    );

    expect(revertSpies.length).toBeGreaterThan(0);

    unmount();

    for (const revertSpy of revertSpies) {
      expect(revertSpy).toHaveBeenCalledTimes(1);
    }

    spy.mockRestore();
  });
});
