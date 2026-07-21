"use client";

import { useRef } from "react";

import { useSiteFooterMotion } from "./site-footer-motion";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteFooterMotion(rootRef);

  return (
    <footer ref={rootRef} className={styles.root} data-gsap="home-footer-root">
      <span className={styles.mark}>IZA BLANK</span>
      <span className={styles.note}>Molded, painted, and exported in your browser.</span>
    </footer>
  );
}
