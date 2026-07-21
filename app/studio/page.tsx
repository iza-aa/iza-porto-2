import Link from "next/link";

export default function Page() {
  return (
    <main
      style={{
        display: "grid",
        placeItems: "center",
        gap: "16px",
        minHeight: "100dvh",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "clamp(2rem, 5vw, 3rem)" }}>
        The generator is being molded.
      </h1>
      <p style={{ margin: 0, maxWidth: "40ch", color: "var(--ink-soft)" }}>
        The 3D studio isn&rsquo;t open yet. Come back soon to mold, paint, and export your own
        figure.
      </p>
      <Link href="/">Back to IZA BLANK</Link>
    </main>
  );
}
