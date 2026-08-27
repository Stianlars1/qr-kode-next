"use client";
import { saveAs } from "file-saver";

export type ErrorLevel = "L" | "M" | "Q" | "H";

/* Max capacity in bytes for QR versjon 40, byte-modus, per feilkorrigeringsnivå. */
export const MAX_BYTES: Record<ErrorLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

export const byteLength = (value: string): number =>
  new TextEncoder().encode(value).length;

export const sanitizeFilename = (value: string): string =>
  value.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40) || "qr-kode";

const serializeSvg = (svg: SVGSVGElement, exportSize: number): string => {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(exportSize));
  clone.setAttribute("height", String(exportSize));
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(clone);
};

const svgToPngBlob = async (
  svg: SVGSVGElement,
  exportSize: number,
  scale: number
): Promise<Blob> => {
  const svgData = serializeSvg(svg, exportSize);
  const base64EncodedSvg = btoa(unescape(encodeURIComponent(svgData)));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(exportSize * scale);
  canvas.height = Math.round(exportSize * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to get canvas context");

  const img = new Image();
  img.src = `data:image/svg+xml;base64,${base64EncodedSvg}`;
  await new Promise((resolve, reject) => {
    img.onload = () => resolve(true);
    img.onerror = reject;
  });

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to create PNG blob"));
    }, "image/png");
  });
};

export const downloadQrSvg = (
  svg: SVGSVGElement,
  exportSize: number,
  value: string
): void => {
  const blob = new Blob([serializeSvg(svg, exportSize)], {
    type: "image/svg+xml;charset=utf-8",
  });
  saveAs(blob, `${sanitizeFilename(value)}.svg`);
};

export const downloadQrPng = async (
  svg: SVGSVGElement,
  exportSize: number,
  scale: number,
  value: string
): Promise<void> => {
  const blob = await svgToPngBlob(svg, exportSize, scale);
  saveAs(blob, `${sanitizeFilename(value)}.png`);
};

export const copyQrPngToClipboard = async (
  svg: SVGSVGElement,
  exportSize: number,
  scale: number
): Promise<boolean> => {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
    return false;
  }
  try {
    const blob = await svgToPngBlob(svg, exportSize, scale);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return true;
  } catch {
    return false;
  }
};

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
