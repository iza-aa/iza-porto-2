import Link from "next/link";

import { GeneratorStudio } from "@/components/studio/generator-studio";

export default function CreatePage() {
  return (
    <main className="studio-page">
      <nav className="studio-nav" aria-label="Studio navigation">
        <Link className="brand-link" href="/">
          TYPEFIELD
        </Link>
        <Link className="studio-back" href="/">
          Back home
        </Link>
      </nav>

      <header className="studio-intro">
        <h1>Rewrite your image.</h1>
        <p>Choose a photograph, add your words, then tune how the light becomes type.</p>
      </header>

      <GeneratorStudio />
    </main>
  );
}
