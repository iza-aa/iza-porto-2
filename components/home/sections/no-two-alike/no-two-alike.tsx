"use client";

import { useRef } from "react";

import { useNoTwoAlikeMotion } from "./no-two-alike-motion";
import styles from "./no-two-alike.module.css";

export function NoTwoAlike() {
  const rootRef = useRef<HTMLElement>(null);
  useNoTwoAlikeMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="rarity"
      className={styles.stage}
      data-gsap="home-s4-root"
    >
      <h2 className={styles.heading} data-gsap="home-s4-heading">
        No two alike.
      </h2>
      <p className={styles.subhead} data-gsap="home-s4-subhead">
        Every figure gets its own edition number the moment you make it.
      </p>
      <span className={styles.number} data-gsap="home-s4-number">
        No. 000000
      </span>
    </section>
  );
}
