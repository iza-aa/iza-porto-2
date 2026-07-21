"use client";

import Link from "next/link";
import { useRef } from "react";

import { useSiteNavigationMotion } from "./site-navigation-motion";
import styles from "./site-navigation.module.css";

const LINKS = [
  { href: "#mold", label: "How It Molds", hook: "home-nav-link-mold" },
  { href: "#paint", label: "Then It's Painted", hook: "home-nav-link-paint" },
  { href: "#rarity", label: "One of One", hook: "home-nav-link-rarity" },
  { href: "#unbox", label: "Unbox It", hook: "home-nav-link-unbox" },
] as const;

export function SiteNavigation() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteNavigationMotion(rootRef);

  return (
    <nav
      ref={rootRef}
      className={styles.root}
      aria-label="Primary navigation"
      data-gsap="home-nav-root"
    >
      <svg aria-hidden="true" focusable="false" className={styles.gooDefs}>
        <filter id="nav-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>
      <Link className={styles.mark} href="/" data-gsap="home-nav-mark">
        IZA BLANK
      </Link>
      <div className={styles.links}>
        <span className={styles.indicator} data-gsap="home-nav-indicator" />
        {LINKS.map((link) => (
          <Link key={link.hook} href={link.href} data-gsap={link.hook}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
