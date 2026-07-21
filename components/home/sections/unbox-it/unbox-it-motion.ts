"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const HOOK = {
  flapLeft: '[data-gsap="home-s5-flap-left"]',
  flapRight: '[data-gsap="home-s5-flap-right"]',
  cta: '[data-gsap="home-s5-cta"]',
} as const;

export function useUnboxItMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const flapLeft = root.querySelector<HTMLElement>(HOOK.flapLeft);
    const flapRight = root.querySelector<HTMLElement>(HOOK.flapRight);
    const cta = root.querySelector<HTMLElement>(HOOK.cta);
    const flaps = [flapLeft, flapRight].filter((node): node is HTMLElement => node !== null);

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(flaps, { rotateY: 0, opacity: 1 });
        if (cta) {
          gsap.set(cta, { opacity: 1, y: 0 });
        }
        return;
      }

      gsap.set(flaps, { transformPerspective: 600 });

      ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          const timeline = gsap.timeline();
          if (flapLeft) {
            timeline.to(flapLeft, { rotateY: -110, duration: 0.6, ease: "power2.inOut" }, 0);
          }
          if (flapRight) {
            timeline.to(flapRight, { rotateY: 110, duration: 0.6, ease: "power2.inOut" }, 0);
          }
          if (cta) {
            timeline.from(cta, { opacity: 0, y: 16, duration: 0.4 }, "-=0.2");
          }
        },
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
