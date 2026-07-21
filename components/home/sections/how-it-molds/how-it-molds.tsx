"use client";

import { useRef } from "react";

import { ARCHETYPES, useHowItMoldsMotion } from "./how-it-molds-motion";
import styles from "./how-it-molds.module.css";

export function HowItMolds() {
  const rootRef = useRef<HTMLElement>(null);
  useHowItMoldsMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="mold"
      className={styles.stage}
      data-gsap="home-s2-root"
    >
      <div className={styles.copy}>
        <h2 className={styles.heading} data-gsap="home-s2-heading">
          Choose a mold.
        </h2>
        <p className={styles.subhead} data-gsap="home-s2-subhead">
          Four base proportions. Infinite variations from each one.
        </p>
        <span className={styles.label} data-gsap="home-s2-label">
          {ARCHETYPES[0].name}
        </span>
      </div>
      <svg
        className={styles.shapeSvg}
        viewBox="0 0 200 260"
        role="img"
        aria-label="A cycling preview of the four mold shapes"
      >
        <path data-gsap="home-s2-shape" d={ARCHETYPES[0].path} />
      </svg>
    </section>
  );
}
