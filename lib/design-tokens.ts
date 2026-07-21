export const COLOR_TOKENS = {
  paper: "#ece6dc",
  paperRaised: "#f5f1e9",
  ink: "#161616",
  inkSoft: "#5c564d",
  line: "#dcd4c6",
  signal: "#c93624",
  error: "#a92d25",
  success: "#23664d",
} as const;

function parseHexChannel(value: string): number {
  return Number.parseInt(value, 16) / 255;
}

function parseHexColor(hex: string): [number, number, number] {
  const normalized = hex.trim().replace(/^#/, "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((character) => `${character}${character}`)
          .join("")
      : normalized;

  if (!/^[0-9a-f]{6}$/i.test(expanded)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  return [
    parseHexChannel(expanded.slice(0, 2)),
    parseHexChannel(expanded.slice(2, 4)),
    parseHexChannel(expanded.slice(4, 6)),
  ];
}

function linearize(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = parseHexColor(hex).map(linearize);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}
