import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const fontFiles = [
  "fonts/cabinet-grotesk/CabinetGrotesk-Regular.woff2",
  "fonts/cabinet-grotesk/CabinetGrotesk-Medium.woff2",
  "fonts/cabinet-grotesk/CabinetGrotesk-Bold.woff2",
  "fonts/switzer/Switzer-Regular.woff2",
  "fonts/switzer/Switzer-Medium.woff2",
  "fonts/switzer/Switzer-Semibold.woff2",
  "fonts/azeret-mono/AzeretMono-Regular.woff2",
  "fonts/azeret-mono/AzeretMono-Medium.woff2",
];

describe("TYPEFIELD typography boundary", () => {
  it("self-hosts the approved font system without Geist fallbacks", () => {
    const layout = readFileSync(join(process.cwd(), "app", "layout.tsx"), "utf8");
    const globalStyles = readFileSync(
      join(process.cwd(), "app", "globals.css"),
      "utf8",
    );
    const navigationStyles = readFileSync(
      join(
        process.cwd(),
        "components",
        "home",
        "navigation",
        "site-navigation.module.css",
      ),
      "utf8",
    );
    const heroStyles = readFileSync(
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

    expect(layout).toContain('from "next/font/local"');
    expect(layout).not.toMatch(/Geist|next\/font\/google/);
    expect(globalStyles).toContain("var(--font-switzer)");
    expect(heroStyles).toContain("var(--font-cabinet-grotesk)");
    expect(navigationStyles).toContain("var(--font-azeret-mono)");
    expect(
      fontFiles.every((fontFile) =>
        existsSync(join(process.cwd(), "app", fontFile)),
      ),
    ).toBe(true);
  });
});
