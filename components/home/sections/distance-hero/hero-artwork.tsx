import Image from "next/image";
import type { CSSProperties } from "react";

import { HERO_ARTWORK } from "@/lib/hero-artwork";

import styles from "./distance-hero.module.css";

export function HeroArtwork() {
  return (
    <div
      className={styles.artwork}
      aria-hidden="true"
      data-hero-artwork
      style={
        {
          "--hero-focal-desktop": HERO_ARTWORK.focalPosition.desktop,
          "--hero-focal-mobile": HERO_ARTWORK.focalPosition.mobile,
        } as CSSProperties
      }
    >
      <Image
        className={`${styles.image} ${styles.composite}`}
        src={HERO_ARTWORK.composite}
        alt=""
        fill
        priority
        sizes="100vw"
      />
      {HERO_ARTWORK.layers.map((layer) => (
        <Image
          className={`${styles.image} ${styles.layer}`}
          key={layer.id}
          src={layer.src}
          alt=""
          fill
          priority
          sizes="100vw"
          data-gsap={layer.hook}
        />
      ))}
      <span className={styles.mobileScrim} data-hero-artwork-scrim />
    </div>
  );
}
