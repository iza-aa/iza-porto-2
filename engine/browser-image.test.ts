import { describe, expect, it } from "vitest";

import { decodeImageFile, validateImageFile } from "./browser-image";

function imageFile(type: string, size = 1): File {
  const file = new File([new Uint8Array(Math.min(size, 16))], "field-image", { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("validateImageFile", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s images", (type) => {
    expect(validateImageFile(imageFile(type))).toEqual({ valid: true });
  });

  it("rejects unsupported file types", () => {
    expect(validateImageFile(imageFile("text/plain"))).toEqual({
      valid: false,
      message: "Use a JPG, PNG, or WebP image.",
    });
  });

  it("rejects empty and oversized images", () => {
    expect(validateImageFile(imageFile("image/png", 0))).toEqual({
      valid: false,
      message: "Choose an image that is not empty.",
    });
    expect(validateImageFile(imageFile("image/png", 20 * 1024 * 1024 + 1))).toEqual({
      valid: false,
      message: "Choose an image smaller than 20MB.",
    });
  });
});

describe("decodeImageFile", () => {
  it("reports when local browser decoding is unavailable", async () => {
    await expect(decodeImageFile(imageFile("image/png"))).rejects.toThrow(
      "This browser cannot decode images locally.",
    );
  });

  it("rejects invalid files before attempting to decode them", async () => {
    await expect(decodeImageFile(imageFile("text/plain"))).rejects.toThrow(
      "Use a JPG, PNG, or WebP image.",
    );
  });
});
