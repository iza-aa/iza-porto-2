import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ComparisonFrame, formatComparisonValue } from "./comparison-frame";

afterEach(cleanup);

describe("ComparisonFrame", () => {
  it("renders an aligned 50/50 comparison with native range semantics", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>(
      "[data-comparison-frame]",
    );
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    expect(frame).toHaveStyle({ "--comparison-position": "50%" });
    expect(input).toHaveValue("50");
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "50% source photograph, 50% typographic field",
    );
    expect(
      container.querySelectorAll('[data-gsap="home-s2-frame"]'),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('[data-gsap="home-s2-wipe-handle"]'),
    ).toHaveLength(1);
  });

  it("updates CSS and accessible value text without a React state contract", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>(
      "[data-comparison-frame]",
    );
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    fireEvent.input(input, { target: { value: "72" } });

    expect(frame).toHaveStyle({ "--comparison-position": "72%" });
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "72% source photograph, 28% typographic field",
    );
  });

  it("keeps keyboard adjustment reliable when the native control is visually hidden", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>(
      "[data-comparison-frame]",
    );
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    fireEvent.keyDown(input, { key: "ArrowRight" });

    expect(input).toHaveValue("51");
    expect(frame).toHaveStyle({ "--comparison-position": "51%" });
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "51% source photograph, 49% typographic field",
    );
  });

  it("maps pointer position across the whole editorial frame", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>(
      "[data-comparison-frame]",
    );
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    input.getBoundingClientRect = () =>
      ({ left: 100, width: 400 } as DOMRect);

    fireEvent.pointerDown(input, { clientX: 400, pointerId: 1 });

    expect(input).toHaveValue("75");
    expect(frame).toHaveStyle({ "--comparison-position": "75%" });
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "75% source photograph, 25% typographic field",
    );
  });

  it("formats clamped source and field percentages", () => {
    expect(formatComparisonValue(-4)).toBe(
      "0% source photograph, 100% typographic field",
    );
    expect(formatComparisonValue(38)).toBe(
      "38% source photograph, 62% typographic field",
    );
    expect(formatComparisonValue(112)).toBe(
      "100% source photograph, 0% typographic field",
    );
  });

  it("does not route continuous comparison values through React state", () => {
    const source = readFileSync(
      join(
        process.cwd(),
        "components",
        "home",
        "sections",
        "photo-rewritten",
        "comparison-frame.tsx",
      ),
      "utf8",
    );

    expect(source).not.toMatch(/useState/);
    expect(source).not.toMatch(/from ["']gsap/);
  });
});
