"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

export const EDITION_LABEL = "No. 000427";

const HOOK = {
  number: '[data-gsap="home-s4-number"]',
} as const;

export function useNoTwoAlikeMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const number = root.querySelector<HTMLElement>(HOOK.number);

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        if (number) {
          number.textContent = EDITION_LABEL;
        }
        return;
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          if (!number) {
            return;
          }
          gsap.to(number, {
            duration: 1.2,
            scrambleText: { text: EDITION_LABEL, chars: "0123456789", speed: 0.3 },
          });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
