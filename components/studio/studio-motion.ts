"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

export type StudioPhase = "empty" | "loading" | "ready";

interface UseStudioMotionOptions {
  readonly rootRef: RefObject<HTMLElement | null>;
  readonly phase: StudioPhase;
  readonly hasError: boolean;
}

const HOOK = {
  stage: '[data-gsap="studio-preview-stage"]',
  empty: '[data-gsap="studio-preview-empty"]',
  canvas: '[data-gsap="studio-preview-canvas"]',
  loading: '[data-gsap="studio-preview-loading"]',
  upload: '[data-gsap="studio-upload-control"]',
  error: '[data-gsap="studio-upload-error"]',
  phrase: '[data-gsap="studio-phrase-control"]',
  density: '[data-gsap="studio-control-density"]',
  contrast: '[data-gsap="studio-control-contrast"]',
  invert: '[data-gsap="studio-control-invert"]',
  privacy: '[data-gsap="studio-privacy-note"]',
} as const;

const ENTRANCE_HOOKS = [
  HOOK.stage,
  HOOK.upload,
  HOOK.phrase,
  HOOK.density,
  HOOK.contrast,
  HOOK.invert,
  HOOK.privacy,
];

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useStudioMotion({ rootRef, phase, hasError }: UseStudioMotionOptions): void {
  const reducedMotion = useRef(prefersReducedMotion());

  useEffect(() => {
    if (!rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      if (reducedMotion.current) {
        gsap.set(ENTRANCE_HOOKS, { opacity: 1, x: 0, y: 0 });
        return;
      }

      gsap
        .timeline()
        .from(HOOK.stage, { opacity: 0, duration: 0.3 })
        .from(HOOK.upload, { opacity: 0, y: 8, duration: 0.3 }, "<")
        .from(HOOK.phrase, { opacity: 0, y: 8, duration: 0.3 }, "+=0.05")
        .from([HOOK.density, HOOK.contrast, HOOK.invert], {
          opacity: 0,
          y: 6,
          duration: 0.25,
          stagger: 0.04,
        }, "+=0.04")
        .from(HOOK.privacy, { opacity: 0, duration: 0.25 }, "+=0.04");
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef]);

  useEffect(() => {
    if (!rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // The decorative placeholders (empty/loading) are aria-hidden and use
      // autoAlpha so a fully-faded overlay also stops intercepting pointer
      // events over the canvas beneath it. The canvas itself keeps a real
      // accessible name at all times, so it only ever animates opacity.
      if (reducedMotion.current) {
        gsap.set(HOOK.empty, { autoAlpha: phase === "empty" ? 1 : 0 });
        gsap.set(HOOK.canvas, { opacity: phase === "ready" ? 1 : 0 });
        gsap.set(HOOK.loading, { autoAlpha: phase === "loading" ? 1 : 0 });
        return;
      }

      gsap.to(HOOK.empty, { autoAlpha: phase === "empty" ? 1 : 0, duration: 0.15 });
      gsap.to(HOOK.canvas, { opacity: phase === "ready" ? 1 : 0, duration: 0.3 });

      if (phase === "loading") {
        gsap.to(HOOK.loading, {
          autoAlpha: 0.4,
          duration: 0.6,
          yoyo: true,
          repeat: -1,
        });
      } else {
        gsap.killTweensOf(HOOK.loading);
        gsap.set(HOOK.loading, { autoAlpha: 0 });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [phase, rootRef]);

  useEffect(() => {
    if (!hasError || !rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // role="alert" must never pass through visibility:hidden, or the
      // announcement can be missed the instant the node is inserted.
      if (reducedMotion.current) {
        gsap.set(HOOK.error, { opacity: 1, x: 0 });
        return;
      }

      gsap.fromTo(
        HOOK.error,
        { x: -4, opacity: 0 },
        { x: 4, opacity: 1, duration: 0.06, repeat: 3, yoyo: true, clearProps: "x" },
      );
    }, rootRef);

    return () => ctx.revert();
  }, [hasError, rootRef]);
}

export function focusGlow(target: Element | null, focused: boolean): void {
  if (!target) {
    return;
  }

  gsap.to(target, {
    color: focused ? "var(--signal)" : "var(--ink)",
    duration: 0.15,
  });
}
