/**
 * WebView-safe color mixing helpers.
 *
 * Android WebView versions shipped on older devices do not support the CSS
 * `color-mix()` function, so Nashira computes blends with RGB channel tokens
 * in CSS and with these helpers for colors that only exist in JavaScript.
 */

export interface RgbChannels {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(hex: string): RgbChannels | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: Number.parseInt(clean[0] + clean[0], 16),
      g: Number.parseInt(clean[1] + clean[1], 16),
      b: Number.parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: Number.parseInt(clean.slice(0, 2), 16),
      g: Number.parseInt(clean.slice(2, 4), 16),
      b: Number.parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

/** Equivalent of campuran srgb hex dengan transparent sebesar alpha. */
export function hexWithAlpha(hex: string, alpha: number): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return hex;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

/** Equivalent of campuran srgb dua hex opaque for opaque hex colors. */
export function mixHexColors(a: string, weightA: number, b: string): string {
  const rgbA = parseHexColor(a);
  const rgbB = parseHexColor(b);
  if (!rgbA || !rgbB) return a;
  const weightB = 1 - weightA;
  const channel = (x: number, y: number) => Math.round(x * weightA + y * weightB);
  return `rgb(${channel(rgbA.r, rgbB.r)}, ${channel(rgbA.g, rgbB.g)}, ${channel(rgbA.b, rgbB.b)})`;
}
