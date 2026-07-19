import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FieldCanvas } from "./field-canvas";

const baseProps = {
  phrase: "Light becomes language",
  columns: 84,
  contrast: 1.15,
  invert: false,
  onError: () => undefined,
};

describe("FieldCanvas", () => {
  it("marks a generated canvas as ready so wide images keep their aspect ratio", () => {
    const bitmap = { width: 2048, height: 500 } as ImageBitmap;
    const markup = renderToStaticMarkup(
      <FieldCanvas {...baseProps} bitmap={bitmap} />,
    );

    expect(markup).toContain('class="field-canvas is-ready"');
  });

  it("keeps the minimum-height empty canvas before an image is chosen", () => {
    const markup = renderToStaticMarkup(
      <FieldCanvas {...baseProps} bitmap={null} />,
    );

    expect(markup).toContain('class="field-canvas"');
    expect(markup).not.toContain("is-ready");
  });
});
