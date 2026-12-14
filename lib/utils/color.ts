export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
  a: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function parseHex(hex: string): RGB | null {
  let h = hex.trim();
  if (h.startsWith("#")) h = h.slice(1);
  if (!/^[0-9a-fA-F]+$/.test(h)) return null;
  if (h.length !== 3 && h.length !== 4 && h.length !== 6 && h.length !== 8) {
    return null;
  }

  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;

  if (h.length === 3) {
    r = parseInt(h[0] + h[0], 16);
    g = parseInt(h[1] + h[1], 16);
    b = parseInt(h[2] + h[2], 16);
  } else if (h.length === 4) {
    r = parseInt(h[0] + h[0], 16);
    g = parseInt(h[1] + h[1], 16);
    b = parseInt(h[2] + h[2], 16);
    a = parseInt(h[3] + h[3], 16) / 255;
  } else if (h.length === 6) {
    r = parseInt(h.slice(0, 2), 16);
    g = parseInt(h.slice(2, 4), 16);
    b = parseInt(h.slice(4, 6), 16);
  } else {
    r = parseInt(h.slice(0, 2), 16);
    g = parseInt(h.slice(2, 4), 16);
    b = parseInt(h.slice(4, 6), 16);
    a = parseInt(h.slice(6, 8), 16) / 255;
  }

  return { r, g, b, a };
}

export function parseRgb(input: string): RGB | null {
  const trimmed = input.trim();
  const fnMatch = trimmed.match(
    /^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i,
  );
  const bareMatch = trimmed.match(/^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?$/);

  const match = fnMatch || bareMatch;
  if (!match) return null;

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;

  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b) || !Number.isFinite(a)) {
    return null;
  }
  if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) return null;
  if (a < 0 || a > 1) return null;

  return { r, g, b, a };
}

export function parseHsl(input: string): HSL | null {
  const trimmed = input.trim();
  const match = trimmed.match(
    /^hsla?\s*\(\s*(-?[\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+)\s*)?\)$/i,
  );
  if (!match) return null;

  const h = Number(match[1]);
  const s = Number(match[2]);
  const l = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;

  if (!Number.isFinite(h) || !Number.isFinite(s) || !Number.isFinite(l) || !Number.isFinite(a)) {
    return null;
  }
  if (s < 0 || s > 100 || l < 0 || l > 100) return null;
  if (a < 0 || a > 1) return null;

  let hue = h % 360;
  if (hue < 0) hue += 360;

  return { h: hue, s, l, a };
}

export function autoDetectColor(
  input: string,
): { type: "hex" | "rgb" | "hsl"; value: RGB | HSL } | null {
  const trimmed = input.trim();
  if (/^#?[0-9a-fA-F]{3,8}$/.test(trimmed)) {
    const rgb = parseHex(trimmed);
    if (rgb) return { type: "hex", value: rgb };
  }
  const rgb = parseRgb(trimmed);
  if (rgb) return { type: "rgb", value: rgb };
  const hsl = parseHsl(trimmed);
  if (hsl) return { type: "hsl", value: hsl };
  return null;
}

export function rgbToHex(rgb: RGB, includeAlpha: boolean): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  let hex = `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  if (includeAlpha) {
    hex += clamp(Math.round(rgb.a * 255), 0, 255)
      .toString(16)
      .padStart(2, "0");
  }
  return hex;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h,
    s: s * 100,
    l: l * 100,
    a: rgb.a,
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r = l;
  let g = l;
  let b = l;

  if (s !== 0) {
    const hue2rgb = (p: number, q: number, t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
    a: hsl.a,
  };
}

export function formatRgb(rgb: RGB): string {
  const r = clamp(Math.round(rgb.r), 0, 255);
  const g = clamp(Math.round(rgb.g), 0, 255);
  const b = clamp(Math.round(rgb.b), 0, 255);
  if (rgb.a === 1) return `rgb(${r}, ${g}, ${b})`;
  return `rgba(${r}, ${g}, ${b}, ${rgb.a.toFixed(2)})`;
}

export function formatHsl(hsl: HSL): string {
  const h = Math.round(hsl.h);
  const s = Math.round(hsl.s);
  const l = Math.round(hsl.l);
  if (hsl.a === 1) return `hsl(${h}, ${s}%, ${l}%)`;
  return `hsla(${h}, ${s}%, ${l}%, ${hsl.a.toFixed(2)})`;
}
