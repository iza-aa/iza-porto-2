import Link from "next/link";

export default function Page() {
  return (
    <main className="site-shell">
      <nav className="site-nav" aria-label="Primary navigation">
        <Link className="brand-link" href="/">
          TYPEFIELD
        </Link>
        <Link className="nav-cta" href="/create">
          Create
        </Link>
      </nav>

      <section className="foundation-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 className="hero-title" id="hero-title">
            Every image has a language.
          </h1>
          <p className="hero-body">
            Rewrite a photograph with your own words, then export it as a
            high-resolution artwork.
          </p>
          <div className="hero-actions">
            <Link className="primary-cta" href="/create">
              Create yours
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
