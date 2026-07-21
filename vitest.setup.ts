import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// next/font/local relies on Next.js's build-time SWC font transform, which
// isn't present under plain Vitest — mock it so importing app/layout.tsx
// doesn't throw outside a real Next.js build.
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--font-mock" }),
}));

// jsdom doesn't implement matchMedia. GSAP's ScrollTrigger calls it
// unconditionally the moment it's registered (module import time, before
// any per-test vi.stubGlobal runs), so a default stub must exist globally.
// Individual tests still override this via vi.stubGlobal for their own
// prefersReducedMotion() checks at runtime.
if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
