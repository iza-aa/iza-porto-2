import { vi } from "vitest";

// Mock next/font/local
vi.mock("next/font/local", () => ({
  default: () => ({
    variable: "--font-test",
  }),
}));

// Mock CSS imports
vi.mock("./app/globals.css", () => ({}));
