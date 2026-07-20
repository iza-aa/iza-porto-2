import { SECTION_TWO_ARTWORK } from "@/lib/section-two-artwork";

import { ComparisonFrame } from "./comparison-frame";
import styles from "./photo-rewritten.module.css";

export function PhotoRewritten() {
  return (
    <section
      className={styles.root}
      id="process"
      aria-labelledby="section-two-title"
      aria-describedby="section-two-body"
    >
      <div className={styles.copy}>
        <h2
          className={styles.title}
          id="section-two-title"
          data-gsap="home-s2-headline"
        >
          Pixels describe light. Type gives it a voice.
        </h2>
        <p
          className={styles.body}
          id="section-two-body"
          data-gsap="home-s2-body"
        >
          One photograph, sampled for light and rebuilt as a field of words.
        </p>
      </div>
      <figure
        className={styles.figure}
        aria-describedby="section-two-artwork-description"
      >
        <ComparisonFrame />
        <figcaption className={styles.captionRail}>
          <span>SOURCE PHOTOGRAPH</span>
          <span>TYPOGRAPHIC FIELD</span>
        </figcaption>
        <p
          className={styles.visuallyHidden}
          id="section-two-artwork-description"
        >
          {SECTION_TWO_ARTWORK.description}
        </p>
      </figure>
    </section>
  );
}
