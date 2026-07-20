import { HeroArtwork } from "./hero-artwork";
import { HeroCopy } from "./hero-copy";
import { HeroMotionRoot } from "./hero-motion-root";
import styles from "./distance-hero.module.css";

export function DistanceHero() {
  return (
    <section
      className={styles.root}
      aria-labelledby="hero-title"
      aria-describedby="hero-artwork-description"
      data-section="distance-hero"
    >
      <HeroMotionRoot>
        <HeroArtwork />
        <HeroCopy />
      </HeroMotionRoot>
      <p className={styles.visuallyHidden} id="hero-artwork-description">
        A solitary figure and civic architecture rewritten as a field of words,
        with pale water opening into paper and concrete resolving into dense
        type.
      </p>
    </section>
  );
}
