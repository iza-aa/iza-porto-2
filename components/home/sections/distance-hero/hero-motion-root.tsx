"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import styles from "./distance-hero.module.css";

interface HeroMotionRootProps {
  readonly children: ReactNode;
}

export function HeroMotionRoot({ children }: HeroMotionRootProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={rootRef}
      className={styles.stage}
      data-gsap="home-s1-pin"
    >
      {children}
    </div>
  );
}
