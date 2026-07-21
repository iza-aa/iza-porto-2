"use client";

import { useRef } from "react";

import { useThenItsPaintedMotion } from "./then-its-painted-motion";
import styles from "./then-its-painted.module.css";

const BLOB_PATH =
  "M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z";

export function ThenItsPainted() {
  const rootRef = useRef<HTMLElement>(null);
  useThenItsPaintedMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="paint"
      className={styles.stage}
      data-gsap="home-s3-root"
    >
      <div className={styles.copy}>
        <h2 className={styles.heading} data-gsap="home-s3-heading">
          Pick up the paint.
        </h2>
        <p className={styles.subhead} data-gsap="home-s3-subhead">
          Drag the drop onto the blank. Every color is yours to choose in the studio.
        </p>
      </div>
      <div className={styles.canvas}>
        <svg
          className={styles.shapeSvg}
          viewBox="0 0 200 260"
          role="img"
          aria-label="A blank figure waiting to be painted"
        >
          <path data-gsap="home-s3-shape" d={BLOB_PATH} className={styles.shapeOutline} />
          <path
            data-gsap="home-s3-fill"
            d={BLOB_PATH}
            className={styles.shapeFill}
            style={{ clipPath: "circle(0% at 50% 50%)" }}
          />
        </svg>
        <span
          className={styles.swatch}
          data-gsap="home-s3-swatch"
          role="button"
          aria-label="Drag this paint drop onto the blank figure"
          tabIndex={0}
        />
      </div>
    </section>
  );
}
