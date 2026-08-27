"use client";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiCopy, FiX } from "react-icons/fi";
import { registerDownload } from "../insights/insightsApi";
import {
  ErrorLevel,
  MAX_BYTES,
  byteLength,
  copyQrPngToClipboard,
  downloadQrPng,
  downloadQrSvg,
  readFileAsDataUrl,
} from "./qrUtils";
import "./generator.scss";

const DEBOUNCE_MS = 150;

const SIZES = [256, 512, 1024] as const;

const LEVELS: { id: ErrorLevel; label: string }[] = [
  { id: "L", label: "Lav (L) - mest plass" },
  { id: "M", label: "Middels (M) - standard" },
  { id: "Q", label: "Kvartil (Q) - robust" },
  { id: "H", label: "Høy (H) - mest robust" },
];

const PNG_SCALES = [1, 3, 6] as const;

export const Generator = () => {
  const [rawValue, setRawValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");
  const [size, setSize] = useState<number>(512);
  const [level, setLevel] = useState<ErrorLevel>("M");
  const [quietZone, setQuietZone] = useState(true);
  const [pngScale, setPngScale] = useState<number>(3);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedValue(rawValue), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [rawValue]);

  /* Logo krever mer feilkorrigering: L og M løftes til Q når logo er lagt til. */
  const effectiveLevel: ErrorLevel =
    logo && (level === "L" || level === "M") ? "Q" : level;

  const bytes = useMemo(() => byteLength(debouncedValue), [debouncedValue]);
  const maxBytes = MAX_BYTES[effectiveLevel];
  const hasTyped = debouncedValue.trim().length > 0;
  const tooLong = hasTyped && bytes > maxBytes;
  const canRender = hasTyped && !tooLong;

  const fitsAtL = bytes <= MAX_BYTES.L;
  const showLevelFix = tooLong && !logo && level !== "L" && fitsAtL;

  const getPreviewSvg = (): SVGSVGElement | null =>
    previewRef.current?.querySelector("svg") ?? null;

  const handleDownload = async (kind: "png" | "svg") => {
    const svg = getPreviewSvg();
    if (!svg || !canRender) return;
    registerDownload(Boolean(logo));
    if (kind === "svg") {
      downloadQrSvg(svg, size, debouncedValue);
    } else {
      await downloadQrPng(svg, size, pngScale, debouncedValue);
    }
  };

  const handleCopy = async () => {
    const svg = getPreviewSvg();
    if (!svg || !canRender) return;
    registerDownload(Boolean(logo));
    const ok = await copyQrPngToClipboard(svg, size, pngScale);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setLogo(await readFileAsDataUrl(file));
    setLogoName(file.name);
  };

  const removeLogo = () => {
    setLogo(null);
    setLogoName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section className="generator" aria-label="QR-kodegenerator">
      <div className="generator__form">
        <div className="generator__field">
          <label htmlFor="qr-content" className="generator__label">
            Innhold
          </label>
          <input
            type="text"
            id="qr-content"
            name="qr-content"
            className="generator__input"
            placeholder="https://din-nettside.no eller tekst"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            aria-invalid={tooLong || undefined}
            aria-describedby={tooLong ? "qr-error" : "qr-help"}
          />
          {tooLong ? (
            <div
              id="qr-error"
              className="generator__error"
              role="alert"
              key={`${effectiveLevel}|${bytes}`}
            >
              <p>
                Innholdet er for langt for valgt feilkorrigering ({bytes} av
                maks {maxBytes} tegn)
              </p>
              {showLevelFix && (
                <button
                  type="button"
                  className="generator__fix"
                  onClick={() => setLevel("L")}
                >
                  Bytt til lav (L)
                </button>
              )}
            </div>
          ) : (
            <p id="qr-help" className="generator__help">
              Lenke, tekst, telefonnummer - alt som kan skannes.
            </p>
          )}
        </div>

        <div className="generator__grid">
          <div className="generator__field">
            <label htmlFor="qr-size" className="generator__label">
              Størrelse
            </label>
            <select
              id="qr-size"
              className="generator__select"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} x {s} px
                </option>
              ))}
            </select>
          </div>

          <div className="generator__field">
            <label htmlFor="qr-level" className="generator__label">
              Feilkorrigering
            </label>
            <select
              id="qr-level"
              className="generator__select"
              value={level}
              onChange={(e) => setLevel(e.target.value as ErrorLevel)}
            >
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="generator__field">
          <span className="generator__label" id="qr-scale-label">
            PNG-oppløsning
          </span>
          <div
            className="generator__segmented"
            role="group"
            aria-labelledby="qr-scale-label"
          >
            {PNG_SCALES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={pngScale === s}
                className={pngScale === s ? "is-active" : undefined}
                onClick={() => setPngScale(s)}
              >
                {s}x
              </button>
            ))}
          </div>
          <p className="generator__help">
            {size * pngScale} x {size * pngScale} px PNG. SVG er alltid skarp.
          </p>
        </div>

        <div className="generator__check-row">
          <input
            type="checkbox"
            id="qr-quiet"
            checked={quietZone}
            onChange={(e) => setQuietZone(e.target.checked)}
          />
          <label htmlFor="qr-quiet">Hvit marg rundt koden (quiet zone)</label>
        </div>

        <div className="generator__field">
          {logo ? (
            <div className="generator__logo-row">
              <span className="generator__logo-name">{logoName}</span>
              <button
                type="button"
                className="generator__logo-remove"
                onClick={removeLogo}
                aria-label="Fjern logoen fra QR-koden"
              >
                <FiX aria-hidden="true" />
                <span>Fjern</span>
              </button>
            </div>
          ) : (
            <label htmlFor="qr-logo" className="generator__logo-label">
              Legg til logo i midten (valgfritt)
            </label>
          )}
          <input
            ref={fileInputRef}
            type="file"
            id="qr-logo"
            accept="image/*"
            className="generator__file"
            onChange={handleLogoUpload}
            aria-label="Last opp logo som legges i midten av QR-koden"
          />
          {logo && (level === "L" || level === "M") && (
            <p className="generator__help">
              Feilkorrigering løftes til kvartil (Q) når logo er lagt til, slik
              at koden fortsatt kan skannes.
            </p>
          )}
        </div>

        <div className="generator__actions">
          <button
            type="button"
            className="button button--primary"
            disabled={!canRender}
            onClick={() => handleDownload("png")}
          >
            Last ned PNG
          </button>
          <button
            type="button"
            className="button button--secondary"
            disabled={!canRender}
            onClick={() => handleDownload("svg")}
          >
            Last ned SVG
          </button>
          <button
            type="button"
            className="button button--secondary generator__copy"
            disabled={!canRender}
            onClick={handleCopy}
            aria-label={
              copied ? "Kopiert til utklippstavlen" : "Kopier til utklippstavlen"
            }
          >
            {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="generator__preview">
        {canRender ? (
          <div
            ref={previewRef}
            className="generator__preview-card"
            role="img"
            aria-label={`QR-kode for ${debouncedValue}`}
          >
            <QRCodeSVG
              key={`${debouncedValue}|${effectiveLevel}|${quietZone}|${logo ?? ""}`}
              value={debouncedValue}
              size={size}
              level={effectiveLevel}
              bgColor="#FFFFFF"
              fgColor="#000000"
              includeMargin={quietZone}
              imageSettings={
                logo
                  ? {
                      src: logo,
                      height: Math.round(size * 0.2),
                      width: Math.round(size * 0.2),
                      excavate: true,
                    }
                  : undefined
              }
            />
          </div>
        ) : (
          <div className="generator__placeholder" aria-hidden="true">
            <span>
              {tooLong ? "Innholdet er for langt" : "Forhåndsvisning"}
            </span>
          </div>
        )}
        <span className="generator__caption">
          Forhåndsvisning - oppdateres mens du skriver. Alltid hvit bakgrunn,
          slik at koden kan skannes.
        </span>
      </div>
    </section>
  );
};
