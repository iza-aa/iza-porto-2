import Link from "next/link";

import styles from "./distance-hero.module.css";

export function HeroCopy() {
  return (
    <div className={styles.copy}>
      <h1
        className={styles.title}
        id="hero-title"
        data-gsap="home-s1-headline"
      >
        Every image has a language.
      </h1>
      <p className={styles.body} data-gsap="home-s1-body">
        Rewrite a photograph with your own words, then shape how the light
        becomes type.
      </p>
      <div className={styles.actions}>
        <Link
          className={styles.primaryAction}
          href="/create"
          data-gsap="home-s1-cta-primary"
        >
          Create yours
        </Link>
        <Link
          className={styles.secondaryAction}
          href="#process"
          data-gsap="home-s1-cta-secondary"
        >
          See the process
        </Link>
      </div>
    </div>
  );
}
