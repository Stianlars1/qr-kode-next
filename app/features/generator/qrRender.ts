/* Egen SVG-rendering av QR-koden fra rå modulmatrise. Ren modul uten
   DOM-avhengigheter, slik at path-bygging og kontrastmåling kan testes isolert.
   Matrisen kommer fra qrcode-biblioteket; tegningen gjør vi selv for å støtte
   modulform, hjørnestil og farge. */
import QRCode from "qrcode";
import type { ErrorLevel } from "./qrUtils";

export type ModuleShape = "square" | "rounded" | "dots";
export type CornerStyle = "square" | "rounded";

/* Minste tillatte WCAG-kontrast mot hvit bakgrunn. Under dette blokkeres
   nedlasting - lav kontrast gjør koden uskannbar for mange lesere. */
export const CONTRAST_MIN = 4;

export interface QrMatrix {
  size: number;
  isDark(x: number, y: number): boolean;
}

export const createMatrix = (value: string, level: ErrorLevel): QrMatrix => {
  const qr = QRCode.create(value, { errorCorrectionLevel: level });
  const size = qr.modules.size;
  const data = qr.modules.data;
  return {
    size,
    isDark: (x, y) => Boolean(data[y * size + x]),
  };
};

/* De tre finder-mønstrene er 7x7-soner i hjørnene. De tegnes som egne former
   (ring + senterprikk) og hoppes over når datamodulene tegnes. */
const finderOrigins = (size: number): [number, number][] => [
  [0, 0],
  [size - 7, 0],
  [0, size - 7],
];

const inFinder = (x: number, y: number, size: number): boolean =>
  finderOrigins(size).some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);

const roundedRectPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string => {
  if (r <= 0) return `M${x} ${y}h${w}v${h}h${-w}z`;
  return (
    `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}` +
    `a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
  );
};

const circlePath = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

export interface Excavation {
  x: number;
  y: number;
  w: number;
  h: number;
}

const inExcavation = (x: number, y: number, ex?: Excavation): boolean =>
  Boolean(
    ex && x + 1 > ex.x && x < ex.x + ex.w && y + 1 > ex.y && y < ex.y + ex.h
  );

/* Path for alle datamoduler (alt utenom finder-sonene) i valgt form.
   Koordinater i modulenheter - viewBox skalerer. */
export const buildModulesPath = (
  matrix: QrMatrix,
  shape: ModuleShape,
  excavation?: Excavation
): string => {
  const parts: string[] = [];
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (!matrix.isDark(x, y)) continue;
      if (inFinder(x, y, matrix.size)) continue;
      if (inExcavation(x, y, excavation)) continue;
      if (shape === "dots") {
        parts.push(circlePath(x + 0.5, y + 0.5, 0.45));
      } else if (shape === "rounded") {
        parts.push(roundedRectPath(x + 0.07, y + 0.07, 0.86, 0.86, 0.28));
      } else {
        parts.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }
  return parts.join("");
};

/* Path for de tre finder-mønstrene: ytre 7x7-ring (med 5x5-hull, tegnes med
   fill-rule evenodd) pluss indre 3x3-prikk. */
export const buildFindersPath = (
  matrix: QrMatrix,
  corner: CornerStyle
): string => {
  const outerR = corner === "rounded" ? 2.2 : 0;
  const holeR = corner === "rounded" ? 1.4 : 0;
  const dotR = corner === "rounded" ? 1.1 : 0;
  const parts: string[] = [];
  for (const [fx, fy] of finderOrigins(matrix.size)) {
    parts.push(roundedRectPath(fx, fy, 7, 7, outerR));
    parts.push(roundedRectPath(fx + 1, fy + 1, 5, 5, holeR));
    parts.push(roundedRectPath(fx + 2, fy + 2, 3, 3, dotR));
  }
  return parts.join("");
};

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/* Godtar #RGB og #RRGGBB. Returnerer null for alt annet. */
export const parseHexColor = (value: string): RgbColor | null => {
  const hex = value.trim();
  const short = /^#([0-9a-fA-F]{3})$/.exec(hex);
  if (short) {
    const [r, g, b] = short[1].split("");
    return {
      r: parseInt(r + r, 16),
      g: parseInt(g + g, 16),
      b: parseInt(b + b, 16),
    };
  }
  const long = /^#([0-9a-fA-F]{6})$/.exec(hex);
  if (!long) return null;
  return {
    r: parseInt(long[1].slice(0, 2), 16),
    g: parseInt(long[1].slice(2, 4), 16),
    b: parseInt(long[1].slice(4, 6), 16),
  };
};

const channelLuminance = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

/* WCAG 2.x-kontrast mellom fargen og hvit (#FFFFFF). */
export const contrastToWhite = (value: string): number | null => {
  const rgb = parseHexColor(value);
  if (!rgb) return null;
  const luminance =
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b);
  return 1.05 / (luminance + 0.05);
};
