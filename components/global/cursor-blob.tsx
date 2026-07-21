"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

import styles from "./cursor-blob.module.css";

export function CursorBlob() {
  const dotRef = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced || !dotRef.current) {
      return;
    }

    const setX = gsap.quickTo(dotRef.current, "x", { duration: 0.4, ease: "power3" });
    const setY = gsap.quickTo(dotRef.current, "y", { duration: 0.4, ease: "power3" });

    const handleMove = (event: PointerEvent) => {
      setX(event.clientX);
      setY(event.clientY);
    };

    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, [reduced]);

  if (reduced) {
    return null;
  }

  return <div ref={dotRef} className={styles.dot} data-gsap="global-cursor-blob" aria-hidden="true" />;
}
