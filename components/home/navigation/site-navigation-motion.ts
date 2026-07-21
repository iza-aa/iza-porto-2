"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";
import { DURATION, EASE, INDICATOR_BASE_WIDTH } from "@/lib/motion-tokens";

const INDICATOR_SELECTOR = '[data-gsap="home-nav-indicator"]';
const MARK_SELECTOR = '[data-gsap="home-nav-mark"]';
const LINK_SELECTOR = '[data-gsap^="home-nav-link-"]';

export function moveIndicatorTo(
  indicator: HTMLElement,
  root: HTMLElement,
  link: HTMLElement,
  reduced: boolean,
): void {
  const rootBox = root.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();
  const x = linkBox.left - rootBox.left;
  const scaleX = linkBox.width / INDICATOR_BASE_WIDTH;

  if (reduced) {
    gsap.set(indicator, { x, scaleX, opacity: 1 });
    return;
  }

  gsap.to(indicator, {
    x,
    scaleX,
    opacity: 1,
    duration: DURATION.quick + 0.05,
    ease: EASE.elasticSnap,
  });
}

export function useSiteNavigationMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const reduced = prefersReducedMotion();
    const links = Array.from(root.querySelectorAll<HTMLElement>(LINK_SELECTOR));
    const indicator = root.querySelector<HTMLElement>(INDICATOR_SELECTOR);
    const mark = root.querySelector<HTMLElement>(MARK_SELECTOR);

    const listeners = links.map((link) => {
      const handler = () => {
        if (indicator) {
          const reference = (indicator.offsetParent as HTMLElement | null) ?? root;
          moveIndicatorTo(indicator, reference, link, reduced);
        }
      };
      link.addEventListener("pointerenter", handler);
      link.addEventListener("focus", handler);
      return { link, handler };
    });

    const ctx = gsap.context(() => {
      const revealTargets = [mark, ...links].filter(
        (node): node is HTMLElement => node !== null,
      );

      if (reduced) {
        gsap.set(revealTargets, { clipPath: "inset(0 0% 0 0)", opacity: 1 });
        return;
      }

      gsap.fromTo(
        revealTargets,
        { clipPath: "inset(0 100% 0 0)", opacity: 0 },
        {
          clipPath: "inset(0 0% 0 0)",
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power2.out",
        },
      );
    }, root);

    return () => {
      ctx.revert();
      listeners.forEach(({ link, handler }) => {
        link.removeEventListener("pointerenter", handler);
        link.removeEventListener("focus", handler);
      });
    };
  }, [rootRef]);
}
