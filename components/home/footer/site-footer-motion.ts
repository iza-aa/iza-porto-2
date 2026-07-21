"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function useSiteFooterMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(root, { opacity: 1 });
        return;
      }

      gsap.set(root, { opacity: 0 });
      ScrollTrigger.create({
        trigger: root,
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.to(root, { opacity: 1, duration: 0.6, ease: "power1.out" });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
