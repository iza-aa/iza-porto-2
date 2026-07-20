import Link from "next/link";

import styles from "./site-navigation.module.css";

export function SiteNavigation() {
  return (
    <nav
      className={styles.root}
      aria-label="Primary navigation"
      data-gsap="home-nav-root"
    >
      <Link className={styles.mark} href="/" data-gsap="home-nav-mark">
        TYPEFIELD
      </Link>
      <div className={styles.links}>
        <Link href="#work" data-gsap="home-nav-link-work">
          Work
        </Link>
        <Link href="#process" data-gsap="home-nav-link-process">
          Process
        </Link>
        <Link
          className={styles.create}
          href="/create"
          data-gsap="home-nav-cta"
        >
          Create
        </Link>
      </div>
    </nav>
  );
}
