import type { ToneSettings } from "./types";

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function linearizeSrgb(channel: number): number {
  const normalized = clamp(channel, 0, 255) / 255;

  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(
  red: number,
  green: number,
  blue: number,
  alpha = 255,
  background = 255,
): number {
  const normalizedAlpha = clamp(alpha, 0, 255) / 255;
  const composite = (channel: number) =>
    clamp(channel, 0, 255) * normalizedAlpha +
    clamp(background, 0, 255) * (1 - normalizedAlpha);

  return (
    0.2126 * linearizeSrgb(composite(red)) +
    0.7152 * linearizeSrgb(composite(green)) +
    0.0722 * linearizeSrgb(composite(blue))
  );
}

export function applyTone(luminance: number, settings: ToneSettings): number {
  if (settings.gamma <= 0) {
    throw new Error("Gamma must be greater than zero.");
  }

  const contrasted = (clamp(luminance, 0, 1) - 0.5) * settings.contrast + 0.5;
  const brightened = clamp(contrasted + settings.brightness, 0, 1);

  return clamp(brightened ** (1 / settings.gamma), 0, 1);
}
