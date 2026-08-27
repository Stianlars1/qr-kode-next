"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiCheck, FiCopy, FiX } from "react-icons/fi";
import { registerDownload } from "../insights/insightsApi";
import {
  CONTRAST_MIN,
  CornerStyle,
  ModuleShape,
  contrastToWhite,
  parseHexColor,
} from "./qrRender";
import { QrSvg } from "./qrSvg";
import {
  EMPTY_FIELDS,
  QR_TYPES,
  QrFields,
  QrType,
  WifiEncryption,
  buildPayload,
  filenameBase,
  hasContent,
  validate,
} from "./qrPayloads";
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

const MODULE_SHAPES: { id: ModuleShape; label: string; glyph: React.ReactNode }[] = [
  {
    id: "square",
    label: "Firkantet",
    glyph: (
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7" fill="currentColor">
        <rect x="0" y="0" width="3" height="3" />
        <rect x="4" y="0" width="3" height="3" />
        <rect x="0" y="4" width="3" height="3" />
        <rect x="4" y="4" width="3" height="3" />
      </svg>
    ),
  },
  {
    id: "rounded",
    label: "Avrundet",
    glyph: (
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7" fill="currentColor">
        <rect x="0" y="0" width="3" height="3" rx="1" />
        <rect x="4" y="0" width="3" height="3" rx="1" />
        <rect x="0" y="4" width="3" height="3" rx="1" />
        <rect x="4" y="4" width="3" height="3" rx="1" />
      </svg>
    ),
  },
  {
    id: "dots",
    label: "Prikker",
    glyph: (
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7" fill="currentColor">
        <circle cx="1.5" cy="1.5" r="1.5" />
        <circle cx="5.5" cy="1.5" r="1.5" />
        <circle cx="1.5" cy="5.5" r="1.5" />
        <circle cx="5.5" cy="5.5" r="1.5" />
      </svg>
    ),
  },
];

const CORNER_STYLES: { id: CornerStyle; label: string; glyph: React.ReactNode }[] = [
  {
    id: "square",
    label: "Firkantet",
    glyph: (
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7">
        <rect x="0.5" y="0.5" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="2" y="2" width="3" height="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "rounded",
    label: "Avrundet",
    glyph: (
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 7 7">
        <rect x="0.5" y="0.5" width="6" height="6" rx="2" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="2" y="2" width="3" height="3" rx="1" fill="currentColor" />
      </svg>
    ),
  },
];

const DEFAULT_FG = "#000000";

const WIFI_ENCRYPTIONS: { id: WifiEncryption; label: string }[] = [
  { id: "WPA", label: "WPA/WPA2" },
  { id: "WEP", label: "WEP" },
  { id: "nopass", label: "Ingen (åpent nettverk)" },
];

/* Tilgjengelig navn på forhåndsvisningen per type - aldri selve payloaden,
   siden Wi-Fi-payload inneholder passord. */
const PREVIEW_LABELS: Record<QrType, string> = {
  url: "QR-kode som åpner nettadressen",
  text: "QR-kode med fritekst",
  wifi: "QR-kode med Wi-Fi-innstillinger",
  vcard: "QR-kode med kontaktkort",
  email: "QR-kode som starter en e-post",
  sms: "QR-kode som starter en SMS",
  tel: "QR-kode som ringer nummeret",
};

export const Generator = () => {
  const [qrType, setQrType] = useState<QrType>("url");
  const [fields, setFields] = useState<QrFields>(EMPTY_FIELDS);
  const [debouncedPayload, setDebouncedPayload] = useState("");
  const [size, setSize] = useState<number>(512);
  const [level, setLevel] = useState<ErrorLevel>("M");
  const [quietZone, setQuietZone] = useState(true);
  const [pngScale, setPngScale] = useState<number>(3);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [moduleShape, setModuleShape] = useState<ModuleShape>("square");
  const [cornerStyle, setCornerStyle] = useState<CornerStyle>("square");
  const [fgColor, setFgColor] = useState(DEFAULT_FG);
  const [fgHexInput, setFgHexInput] = useState(DEFAULT_FG);

  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setField = <K extends keyof QrFields>(key: K, value: QrFields[K]) =>
    setFields((f) => ({ ...f, [key]: value }));

  const payload = useMemo(() => buildPayload(qrType, fields), [qrType, fields]);
  const hasTyped = hasContent(qrType, fields);
  const validationError = hasTyped ? validate(qrType, fields) : null;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedPayload(payload), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [payload]);

  /* Logo krever mer feilkorrigering: L og M løftes til Q når logo er lagt til. */
  const effectiveLevel: ErrorLevel =
    logo && (level === "L" || level === "M") ? "Q" : level;

  const bytes = useMemo(() => byteLength(debouncedPayload), [debouncedPayload]);
  const maxBytes = MAX_BYTES[effectiveLevel];
  const tooLong = hasTyped && !validationError && bytes > maxBytes;
  const canRender = hasTyped && !validationError && !tooLong;

  const contrast = contrastToWhite(fgColor) ?? 0;
  const contrastOk = contrast >= CONTRAST_MIN;
  const contrastLabel = `${contrast.toFixed(1).replace(".", ",")}:1`;
  const canExport = canRender && contrastOk;

  const applyColor = (value: string) => {
    setFgHexInput(value);
    if (parseHexColor(value)) setFgColor(value);
  };

  const fitsAtL = bytes <= MAX_BYTES.L;
  const showLevelFix = tooLong && !logo && level !== "L" && fitsAtL;
  const errorMessage = validationError
    ? validationError
    : tooLong
      ? `Innholdet er for langt for valgt feilkorrigering (${bytes} av maks ${maxBytes} tegn)`
      : null;

  const getPreviewSvg = (): SVGSVGElement | null =>
    previewRef.current?.querySelector("svg") ?? null;

  const handleDownload = async (kind: "png" | "svg") => {
    const svg = getPreviewSvg();
    if (!svg || !canExport) return;
    registerDownload(Boolean(logo));
    const name = filenameBase(qrType, fields);
    if (kind === "svg") {
      downloadQrSvg(svg, size, name);
    } else {
      await downloadQrPng(svg, size, pngScale, name);
    }
  };

  const handleCopy = async () => {
    const svg = getPreviewSvg();
    if (!svg || !canExport) return;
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

  const textField = (
    id: string,
    label: string,
    key: keyof QrFields,
    opts?: {
      placeholder?: string;
      help?: string;
      multiline?: boolean;
      invalid?: boolean;
      inputMode?: "tel" | "email" | "url";
    }
  ) => (
    <div className="generator__field">
      <label htmlFor={id} className="generator__label">
        {label}
      </label>
      {opts?.multiline ? (
        <textarea
          id={id}
          name={id}
          className="generator__input generator__textarea"
          placeholder={opts?.placeholder}
          rows={3}
          value={fields[key] as string}
          onChange={(e) => setField(key, e.target.value as QrFields[typeof key])}
          aria-invalid={opts?.invalid || undefined}
          aria-describedby={opts?.invalid ? "qr-error" : undefined}
        />
      ) : (
        <input
          type="text"
          id={id}
          name={id}
          className="generator__input"
          placeholder={opts?.placeholder}
          inputMode={opts?.inputMode}
          autoComplete="off"
          spellCheck={false}
          value={fields[key] as string}
          onChange={(e) => setField(key, e.target.value as QrFields[typeof key])}
          aria-invalid={opts?.invalid || undefined}
          aria-describedby={opts?.invalid ? "qr-error" : undefined}
        />
      )}
      {opts?.help && !opts?.invalid && (
        <p className="generator__help">{opts.help}</p>
      )}
    </div>
  );

  const invalid = Boolean(validationError);

  const typeFields: Record<QrType, React.ReactNode> = {
    url: textField("qr-url", "Nettadresse", "url", {
      placeholder: "din-nettside.no",
      help: "https:// legges til automatisk om det mangler.",
      invalid,
      inputMode: "url",
    }),
    text: textField("qr-text", "Tekst", "text", {
      placeholder: "Teksten som skal ligge i koden",
      help: "Innholdet brukes akkurat slik du skriver det.",
      multiline: true,
      invalid,
    }),
    wifi: (
      <>
        {textField("qr-wifi-ssid", "Nettverksnavn (SSID)", "wifiSsid", {
          placeholder: "MittNettverk",
          invalid,
        })}
        <div className="generator__grid">
          <div className="generator__field">
            <label htmlFor="qr-wifi-enc" className="generator__label">
              Kryptering
            </label>
            <select
              id="qr-wifi-enc"
              className="generator__select"
              value={fields.wifiEncryption}
              onChange={(e) =>
                setField("wifiEncryption", e.target.value as WifiEncryption)
              }
            >
              {WIFI_ENCRYPTIONS.map((enc) => (
                <option key={enc.id} value={enc.id}>
                  {enc.label}
                </option>
              ))}
            </select>
          </div>
          {fields.wifiEncryption !== "nopass" && (
            <div className="generator__field">
              <label htmlFor="qr-wifi-pass" className="generator__label">
                Passord
              </label>
              <input
                type="text"
                id="qr-wifi-pass"
                name="qr-wifi-pass"
                className="generator__input"
                autoComplete="off"
                spellCheck={false}
                value={fields.wifiPassword}
                onChange={(e) => setField("wifiPassword", e.target.value)}
              />
            </div>
          )}
        </div>
        <div className="generator__check-row">
          <input
            type="checkbox"
            id="qr-wifi-hidden"
            checked={fields.wifiHidden}
            onChange={(e) => setField("wifiHidden", e.target.checked)}
          />
          <label htmlFor="qr-wifi-hidden">Skjult nettverk</label>
        </div>
      </>
    ),
    vcard: (
      <>
        {textField("qr-vcard-name", "Navn", "vcardName", {
          placeholder: "Ola Nordmann",
          invalid,
        })}
        <div className="generator__grid">
          {textField("qr-vcard-phone", "Telefon (valgfritt)", "vcardPhone", {
            inputMode: "tel",
          })}
          {textField("qr-vcard-email", "E-post (valgfritt)", "vcardEmail", {
            inputMode: "email",
          })}
          {textField("qr-vcard-org", "Firma (valgfritt)", "vcardOrg")}
          {textField("qr-vcard-title", "Tittel (valgfritt)", "vcardTitle")}
        </div>
        {textField("qr-vcard-url", "Nettside (valgfritt)", "vcardUrl", {
          inputMode: "url",
        })}
      </>
    ),
    email: (
      <>
        {textField("qr-email-to", "Mottaker", "emailTo", {
          placeholder: "navn@firma.no",
          invalid,
          inputMode: "email",
        })}
        {textField("qr-email-subject", "Emne (valgfritt)", "emailSubject")}
        {textField("qr-email-body", "Melding (valgfritt)", "emailBody", {
          multiline: true,
        })}
      </>
    ),
    sms: (
      <>
        {textField("qr-sms-number", "Telefonnummer", "smsNumber", {
          placeholder: "+47 912 34 567",
          invalid,
          inputMode: "tel",
        })}
        {textField("qr-sms-message", "Melding (valgfritt)", "smsMessage", {
          multiline: true,
        })}
      </>
    ),
    tel: textField("qr-tel-number", "Telefonnummer", "telNumber", {
      placeholder: "+47 912 34 567",
      help: "Skanning åpner nummeret klart til oppringing.",
      invalid,
      inputMode: "tel",
    }),
  };

  return (
    <section className="generator" aria-label="QR-kodegenerator">
      <div className="generator__form">
        <span className="generator__group-label" aria-hidden="true">
          Innhold
        </span>

        <div className="generator__field">
          <span className="generator__label" id="qr-type-label">
            Hva skal QR-koden inneholde?
          </span>
          <div
            className="generator__chips"
            role="group"
            aria-labelledby="qr-type-label"
          >
            {QR_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={qrType === t.id}
                className={qrType === t.id ? "is-active" : undefined}
                onClick={() => setQrType(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {typeFields[qrType]}

        {errorMessage && (
          <div
            id="qr-error"
            className="generator__error"
            role="alert"
            key={`${qrType}|${effectiveLevel}|${errorMessage}`}
          >
            <p>{errorMessage}</p>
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
        )}

        <hr className="generator__divider" />
        <span className="generator__group-label" aria-hidden="true">
          Design
        </span>

        <div className="generator__field">
          <span className="generator__label" id="qr-shape-label">
            Modulform
          </span>
          <div
            className="generator__segmented"
            role="group"
            aria-labelledby="qr-shape-label"
          >
            {MODULE_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={moduleShape === s.id}
                className={moduleShape === s.id ? "is-active" : undefined}
                onClick={() => setModuleShape(s.id)}
              >
                {s.glyph}
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="generator__field">
          <span className="generator__label" id="qr-corner-label">
            Hjørnestil
          </span>
          <div
            className="generator__segmented"
            role="group"
            aria-labelledby="qr-corner-label"
          >
            {CORNER_STYLES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cornerStyle === c.id}
                className={cornerStyle === c.id ? "is-active" : undefined}
                onClick={() => setCornerStyle(c.id)}
              >
                {c.glyph}
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="generator__field">
          <label htmlFor="qr-color" className="generator__label">
            Forgrunnsfarge
          </label>
          <div className="generator__color-row">
            <input
              type="color"
              id="qr-color"
              className="generator__color"
              value={parseHexColor(fgColor) ? fgColor : DEFAULT_FG}
              onChange={(e) => applyColor(e.target.value)}
            />
            <input
              type="text"
              className="generator__input generator__hex"
              value={fgHexInput}
              onChange={(e) => applyColor(e.target.value)}
              onBlur={() => setFgHexInput(fgColor)}
              autoComplete="off"
              spellCheck={false}
              aria-label="Forgrunnsfarge som hex-verdi"
              aria-invalid={!contrastOk || undefined}
              aria-describedby={contrastOk ? "qr-contrast" : "qr-contrast-error"}
            />
            {contrastOk && (
              <span id="qr-contrast" className="generator__help">
                Kontrast {contrastLabel} - godkjent
              </span>
            )}
          </div>
          {contrastOk ? (
            <p className="generator__help">
              Bakgrunnen er alltid hvit, slik at koden kan skannes.
            </p>
          ) : (
            <div
              id="qr-contrast-error"
              className="generator__error"
              role="alert"
            >
              <p>
                For lav kontrast mot hvit ({contrastLabel}). Nedlasting er
                blokkert til kontrasten er minst {CONTRAST_MIN}:1 - velg en
                mørkere farge.
              </p>
              <button
                type="button"
                className="generator__fix"
                onClick={() => {
                  setFgColor(DEFAULT_FG);
                  setFgHexInput(DEFAULT_FG);
                }}
              >
                Bruk svart
              </button>
            </div>
          )}
        </div>

        <hr className="generator__divider" />
        <span className="generator__group-label" aria-hidden="true">
          Eksport
        </span>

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
            disabled={!canExport}
            onClick={() => handleDownload("png")}
          >
            Last ned PNG
          </button>
          <button
            type="button"
            className="button button--secondary"
            disabled={!canExport}
            onClick={() => handleDownload("svg")}
          >
            Last ned SVG
          </button>
          <button
            type="button"
            className="button button--secondary generator__copy"
            disabled={!canExport}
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
        {canRender && debouncedPayload ? (
          <>
            <div
              ref={previewRef}
              className="generator__preview-card"
              role="img"
              aria-label={PREVIEW_LABELS[qrType]}
            >
              <QrSvg
                key={`${debouncedPayload}|${effectiveLevel}|${quietZone}|${logo ?? ""}|${moduleShape}|${cornerStyle}|${fgColor}`}
                value={debouncedPayload}
                level={effectiveLevel}
                size={size}
                quietZone={quietZone}
                fgColor={fgColor}
                moduleShape={moduleShape}
                cornerStyle={cornerStyle}
                logo={logo}
              />
            </div>
            <code className="generator__payload" aria-hidden="true">
              {debouncedPayload}
            </code>
          </>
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
