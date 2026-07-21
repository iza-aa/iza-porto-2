"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin);

export interface Archetype {
  readonly name: string;
  readonly path: string;
}

export const ARCHETYPES: readonly Archetype[] = [
  {
    name: "Chibi",
    path: "M100 10 C 40 10 25 35 30 55 C 15 55 10 75 25 85 C 15 110 15 170 45 200 C 75 225 125 225 155 200 C 185 170 185 110 175 85 C 190 75 185 55 170 55 C 175 35 160 10 100 10 Z",
  },
  {
    name: "Slender",
    path: "M100 15 C 75 15 65 30 68 45 C 55 50 50 65 60 75 C 50 90 50 220 75 245 C 85 250 115 250 125 245 C 150 220 150 90 140 75 C 150 65 145 50 132 45 C 135 30 125 15 100 15 Z",
  },
  {
    name: "Chunky",
    path: "M60 20 C 45 20 40 35 45 45 C 30 45 25 60 35 70 C 25 75 25 195 35 210 C 45 240 155 240 165 210 C 175 195 175 75 165 70 C 175 60 170 45 155 45 C 160 35 155 20 140 20 Z",
  },
  {
    name: "Blob",
    path: "M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z",
  },
];

const HOOK = {
  shape: '[data-gsap="home-s2-shape"]',
  label: '[data-gsap="home-s2-label"]',
} as const;

export function useHowItMoldsMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const shape = root.querySelector<SVGPathElement>(HOOK.shape);
    const label = root.querySelector<HTMLElement>(HOOK.label);
    const last = ARCHETYPES[ARCHETYPES.length - 1];

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        if (shape) {
          shape.setAttribute("d", last.path);
        }
        if (label) {
          label.textContent = last.name;
        }
        return;
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          if (!shape || !label) {
            return;
          }

          const timeline = gsap.timeline();
          ARCHETYPES.slice(1).forEach((archetype) => {
            timeline
              .to(shape, { duration: 0.8, morphSVG: archetype.path, ease: "power2.inOut" })
              .call(() => {
                label.textContent = archetype.name;
              });
          });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
