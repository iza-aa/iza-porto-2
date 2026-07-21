import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// next/font/local relies on Next.js's build-time SWC font transform, which
// isn't present under plain Vitest — mock it so importing app/layout.tsx
// doesn't throw outside a real Next.js build.
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--font-mock" }),
}));
