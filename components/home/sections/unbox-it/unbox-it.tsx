"use client";

import Link from "next/link";
import { useRef } from "react";

import { useUnboxItMotion } from "./unbox-it-motion";
import styles from "./unbox-it.module.css";

export function UnboxIt() {
  const rootRef = useRef<HTMLElement>(null);
  useUnboxItMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="unbox"
      className={styles.stage}
      data-gsap="home-s5-root"
    >
      <h2 className={styles.heading} data-gsap="home-s5-heading">
        Unbox it.
      </h2>
      <p className={styles.subhead} data-gsap="home-s5-subhead">
        Every mold, every color, every export — yours in the studio.
      </p>
      <div className={styles.box}>
        <div className={styles.flapLeft} data-gsap="home-s5-flap-left" />
        <div className={styles.flapRight} data-gsap="home-s5-flap-right" />
      </div>
      <Link className={styles.cta} href="/studio" data-gsap="home-s5-cta">
        Open your box
      </Link>
    </section>
  );
}
