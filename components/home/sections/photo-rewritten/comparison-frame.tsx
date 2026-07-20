"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useRef,
} from "react";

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
  const dragPointerRef = useRef<number | null>(null);
  const initial = SECTION_TWO_ARTWORK.initialPosition;

  function applyComparisonValue(input: HTMLInputElement, value: number) {
    const source = clampComparisonValue(value);

    input.value = String(source);
    frameRef.current?.style.setProperty("--comparison-position", `${source}%`);
    input.setAttribute("aria-valuetext", formatComparisonValue(source));
  }

  function handleInput(event: FormEvent<HTMLInputElement>) {
    applyComparisonValue(event.currentTarget, Number(event.currentTarget.value));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const current = Number(input.value);
    const nextByKey: Partial<Record<string, number>> = {
      ArrowDown: current - 1,
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      End: 100,
      Home: 0,
    };
    const next = nextByKey[event.key];

    if (next === undefined) return;

    event.preventDefault();
    applyComparisonValue(input, next);
  }

  function updateFromPointer(event: PointerEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const bounds = input.getBoundingClientRect();

    if (bounds.width === 0) return;

    applyComparisonValue(
      input,
      ((event.clientX - bounds.left) / bounds.width) * 100,
    );
  }

  function handlePointerDown(event: PointerEvent<HTMLInputElement>) {
    dragPointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromPointer(event);
  }

  function handlePointerMove(event: PointerEvent<HTMLInputElement>) {
    if (dragPointerRef.current !== event.pointerId) return;
    updateFromPointer(event);
  }

  function handlePointerEnd(event: PointerEvent<HTMLInputElement>) {
    if (dragPointerRef.current !== event.pointerId) return;

    dragPointerRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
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
        onKeyDown={handleKeyDown}
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
      />
      <span className={styles.divider} aria-hidden="true">
        <span className={styles.dividerLine} />
        <span className={styles.handle} data-gsap="home-s2-wipe-handle" />
      </span>
    </div>
  );
}
