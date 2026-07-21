"use client";

import { useRef } from "react";

import { useTheBlankMotion } from "./the-blank-motion";
import styles from "./the-blank.module.css";

export function TheBlank() {
  const rootRef = useRef<HTMLElement>(null);
  useTheBlankMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="hero"
      className={styles.stage}
      aria-label="The Blank"
      data-gsap="home-s1-root"
    >
      <div className={styles.copy}>
        <h1 className={styles.heading} data-gsap="home-s1-heading">
          Every figure starts as a blank.
        </h1>
        <p className={styles.subhead} data-gsap="home-s1-subhead">
          Mold it. Paint it. Make the one nobody else has.
        </p>
      </div>
      <svg
        className={styles.blob}
        data-gsap="home-s1-blob"
        viewBox="0 0 200 260"
        role="img"
        aria-label="An unshaped blank figure"
      >
        <path d="M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z" />
      </svg>
    </section>
  );
}
