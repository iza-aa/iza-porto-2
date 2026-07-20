"use client";

import Image from "next/image";
import { type CSSProperties, type FormEvent, useRef } from "react";

import { SECTION_TWO_ARTWORK } from "@/lib/section-two-artwork";

import styles from "./photo-rewritten.module.css";

type ComparisonStyle = CSSProperties & {
  "--comparison-position": string;
};

function clampComparisonValue(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function formatComparisonValue(sourcePercent: number) {
  const source = clampComparisonValue(sourcePercent);
  return `${source}% source photograph, ${100 - source}% typographic field`;
}

export function ComparisonFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const initial = SECTION_TWO_ARTWORK.initialPosition;

  function handleInput(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const source = clampComparisonValue(Number(input.value));

    frameRef.current?.style.setProperty("--comparison-position", `${source}%`);
    input.setAttribute("aria-valuetext", formatComparisonValue(source));
  }

  return (
    <div
      className={styles.frame}
      data-comparison-frame
      data-gsap="home-s2-frame"
      ref={frameRef}
      style={{ "--comparison-position": `${initial}%` } as ComparisonStyle}
    >
      <Image
        className={styles.image}
        src={SECTION_TWO_ARTWORK.output}
        alt=""
        fill
        sizes="(max-width: 767px) calc(100vw - 32px), min(1440px, calc(100vw - 40px))"
      />
      <div className={styles.sourceClip} aria-hidden="true">
        <Image
          className={styles.image}
          src={SECTION_TWO_ARTWORK.source}
          alt=""
          fill
          sizes="(max-width: 767px) calc(100vw - 32px), min(1440px, calc(100vw - 40px))"
        />
      </div>
      <input
        className={styles.range}
        type="range"
        min="0"
        max="100"
        step="1"
        defaultValue={initial}
        aria-label="Reveal the source photograph"
        aria-valuetext={formatComparisonValue(initial)}
        onInput={handleInput}
      />
      <span className={styles.divider} aria-hidden="true">
        <span className={styles.dividerLine} />
        <span className={styles.handle} data-gsap="home-s2-wipe-handle" />
      </span>
    </div>
  );
}
