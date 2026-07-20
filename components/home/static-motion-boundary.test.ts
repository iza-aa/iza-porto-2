import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const filePath = join(directory, entry);

    return statSync(filePath).isDirectory()
      ? sourceFiles(filePath)
      : [filePath];
  });
}

describe("static homepage motion boundary", () => {
  it("contains no GSAP or Motion imports before the motion phase", () => {
    const files = sourceFiles(join(process.cwd(), "components", "home")).filter(
      (file) =>
        (file.endsWith(".ts") || file.endsWith(".tsx")) &&
        !file.endsWith(".test.ts") &&
        !file.endsWith(".test.tsx"),
    );
    const source = files.map((file) => readFileSync(file, "utf8")).join("\n");

    expect(source).not.toMatch(/from ["']gsap/);
    expect(source).not.toMatch(/from ["']motion\/react/);
    expect(source).not.toMatch(/from ["']framer-motion/);
  });

  it("keeps the composite while hiding depth layers for reduced motion", () => {
    const stylesheet = readFileSync(
      join(
        process.cwd(),
        "components",
        "home",
        "sections",
        "distance-hero",
        "distance-hero.module.css",
      ),
      "utf8",
    );
    const reducedMotion = stylesheet.slice(
      stylesheet.indexOf("@media (prefers-reduced-motion: reduce)"),
    );

    expect(reducedMotion).toMatch(/\.layer\s*{[\s\S]*?display:\s*none;/);
    expect(reducedMotion).not.toMatch(
      /\.composite\s*{[\s\S]*?display:\s*none;/,
    );
  });

  it("protects copy contrast at the tablet breakpoint", () => {
    const stylesheet = readFileSync(
      join(
        process.cwd(),
        "components",
        "home",
        "sections",
        "distance-hero",
        "distance-hero.module.css",
      ),
      "utf8",
    );

    expect(stylesheet).toMatch(
      /@media \(min-width: 768px\) and \(max-width: 1023px\)[\s\S]*?\.mobileScrim\s*{[\s\S]*?display:\s*block;[\s\S]*?linear-gradient\(/,
    );
  });
});
