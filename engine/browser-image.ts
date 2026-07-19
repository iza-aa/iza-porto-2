const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ImageValidation =
  | { readonly valid: true }
  | { readonly valid: false; readonly message: string };

export function validateImageFile(file: File): ImageValidation {
  if (file.size === 0) {
    return { valid: false, message: "Choose an image that is not empty." };
  }

  if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
    return { valid: false, message: "Use a JPG, PNG, or WebP image." };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { valid: false, message: "Choose an image smaller than 20MB." };
  }

  return { valid: true };
}

export async function decodeImageFile(file: File): Promise<ImageBitmap> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.message);
  }

  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser cannot decode images locally.");
  }

  return createImageBitmap(file);
}
