"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(Draggable);

const HOOK = {
  fill: '[data-gsap="home-s3-fill"]',
  swatch: '[data-gsap="home-s3-swatch"]',
} as const;

export function useThenItsPaintedMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const fill = root.querySelector<HTMLElement>(HOOK.fill);
    const swatch = root.querySelector<HTMLElement>(HOOK.swatch);
    const reduced = prefersReducedMotion();

    const reveal = () => {
      if (!fill) {
        return;
      }
      if (reduced) {
        gsap.set(fill, { clipPath: "circle(150% at 50% 50%)" });
        return;
      }
      gsap.to(fill, { clipPath: "circle(150% at 50% 50%)", duration: 0.9, ease: "power2.out" });
    };

    let draggableInstance: Draggable[] | undefined;

    const ctx = gsap.context(() => {
      if (reduced) {
        reveal();
        return;
      }

      if (!swatch) {
        return;
      }

      draggableInstance = Draggable.create(swatch, {
        type: "x,y",
        bounds: root,
        inertia: false,
        onDragStart() {
          gsap.to(swatch, { scale: 1.15, duration: 0.15, ease: "power2.out" });
        },
        onDragEnd() {
          gsap.to(swatch, { scale: 1, duration: 0.2, ease: "power2.out" });
        },
        onRelease() {
          const swatchBox = swatch.getBoundingClientRect();
          const fillBox = fill?.getBoundingClientRect();
          if (!fillBox) {
            return;
          }
          const overlapsX = swatchBox.left < fillBox.right && swatchBox.right > fillBox.left;
          const overlapsY = swatchBox.top < fillBox.bottom && swatchBox.bottom > fillBox.top;
          if (overlapsX && overlapsY) {
            reveal();
          } else {
            gsap.to(swatch, { x: 0, y: 0, duration: 0.4, ease: "back.out(1.7)" });
          }
        },
      });
    }, root);

    return () => {
      ctx.revert();
      draggableInstance?.forEach((instance) => instance.kill());
    };
  }, [rootRef]);
}
