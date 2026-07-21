"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

const HOOK = {
  heading: '[data-gsap="home-s1-heading"]',
  subhead: '[data-gsap="home-s1-subhead"]',
  blob: '[data-gsap="home-s1-blob"]',
} as const;

export function useTheBlankMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set([HOOK.heading, HOOK.subhead], { opacity: 1, y: 0 });
        gsap.set(HOOK.blob, { scaleX: 1, scaleY: 1, rotate: 0 });
        return;
      }

      gsap
        .timeline()
        .from(HOOK.heading, { opacity: 0, y: 16, duration: 0.5 })
        .from(HOOK.subhead, { opacity: 0, y: 12, duration: 0.4 }, "-=0.25");

      gsap.to(HOOK.blob, {
        scaleX: 1.04,
        scaleY: 0.96,
        rotate: 2,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        transformOrigin: "50% 50%",
      });
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef]);
}
