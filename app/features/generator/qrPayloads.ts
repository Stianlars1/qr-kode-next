/* Payload-bygging for alle innholdstyper. Ren modul uten DOM-avhengigheter,
   slik at escaping og validering kan testes isolert. */

export type QrType = "url" | "text" | "wifi" | "vcard" | "email" | "sms" | "tel";

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface QrFields {
  url: string;
  text: string;
  wifiSsid: string;
  wifiEncryption: WifiEncryption;
  wifiPassword: string;
  wifiHidden: boolean;
  vcardName: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardOrg: string;
  vcardTitle: string;
  vcardUrl: string;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  smsNumber: string;
  smsMessage: string;
  telNumber: string;
}

export const EMPTY_FIELDS: QrFields = {
  url: "",
  text: "",
  wifiSsid: "",
  wifiEncryption: "WPA",
  wifiPassword: "",
  wifiHidden: false,
  vcardName: "",
  vcardPhone: "",
  vcardEmail: "",
  vcardOrg: "",
  vcardTitle: "",
  vcardUrl: "",
  emailTo: "",
  emailSubject: "",
  emailBody: "",
  smsNumber: "",
  smsMessage: "",
  telNumber: "",
};

export const QR_TYPES: { id: QrType; label: string }[] = [
  { id: "url", label: "Nettside" },
  { id: "text", label: "Fritekst" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "vcard", label: "Kontakt" },
  { id: "email", label: "E-post" },
  { id: "sms", label: "SMS" },
  { id: "tel", label: "Telefon" },
];

const HAS_SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const PHONE_CHARS = /^\+?[\d\s()-]+$/;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeUrl = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
};

/* WIFI-formatet bruker \ ; , : " som styringstegn - alle må escapes med backslash. */
export const escapeWifi = (value: string): string =>
  value.replace(/([\\;,:"])/g, "\\$1");

/* vCard 3.0 (RFC 2426): backslash, semikolon, komma og linjeskift escapes. */
export const escapeVcard = (value: string): string =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");

const cleanPhone = (value: string): string => value.replace(/[\s()-]/g, "");

const buildWifi = (f: QrFields): string => {
  const parts = [
    `T:${f.wifiEncryption === "nopass" ? "nopass" : f.wifiEncryption}`,
    `S:${escapeWifi(f.wifiSsid.trim())}`,
  ];
  if (f.wifiEncryption !== "nopass" && f.wifiPassword) {
    parts.push(`P:${escapeWifi(f.wifiPassword)}`);
  }
  if (f.wifiHidden) parts.push("H:true");
  return `WIFI:${parts.join(";")};;`;
};

const buildVcard = (f: QrFields): string => {
  const name = f.vcardName.trim();
  const spaceIdx = name.lastIndexOf(" ");
  const first = spaceIdx > 0 ? name.slice(0, spaceIdx) : name;
  const last = spaceIdx > 0 ? name.slice(spaceIdx + 1) : "";
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVcard(last)};${escapeVcard(first)};;;`,
    `FN:${escapeVcard(name)}`,
  ];
  if (f.vcardPhone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVcard(f.vcardPhone.trim())}`);
  if (f.vcardEmail.trim()) lines.push(`EMAIL:${escapeVcard(f.vcardEmail.trim())}`);
  if (f.vcardOrg.trim()) lines.push(`ORG:${escapeVcard(f.vcardOrg.trim())}`);
  if (f.vcardTitle.trim()) lines.push(`TITLE:${escapeVcard(f.vcardTitle.trim())}`);
  if (f.vcardUrl.trim()) lines.push(`URL:${escapeVcard(normalizeUrl(f.vcardUrl))}`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
};

const buildEmail = (f: QrFields): string => {
  const params = new URLSearchParams();
  if (f.emailSubject.trim()) params.set("subject", f.emailSubject.trim());
  if (f.emailBody.trim()) params.set("body", f.emailBody.trim());
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${f.emailTo.trim()}${query ? `?${query}` : ""}`;
};

export const buildPayload = (type: QrType, f: QrFields): string => {
  switch (type) {
    case "url":
      return normalizeUrl(f.url);
    case "text":
      return f.text;
    case "wifi":
      return buildWifi(f);
    case "vcard":
      return buildVcard(f);
    case "email":
      return buildEmail(f);
    case "sms": {
      const msg = f.smsMessage.trim();
      return `SMSTO:${cleanPhone(f.smsNumber.trim())}${msg ? `:${msg}` : ""}`;
    }
    case "tel":
      return `tel:${cleanPhone(f.telNumber.trim())}`;
  }
};

/* Har brukeren begynt å fylle ut det som trengs for typen? Styrer når
   forhåndsvisning og validering slår inn. */
export const hasContent = (type: QrType, f: QrFields): boolean => {
  switch (type) {
    case "url":
      return f.url.trim().length > 0;
    case "text":
      return f.text.trim().length > 0;
    case "wifi":
      return f.wifiSsid.trim().length > 0;
    case "vcard":
      return f.vcardName.trim().length > 0;
    case "email":
      return f.emailTo.trim().length > 0;
    case "sms":
      return f.smsNumber.trim().length > 0;
    case "tel":
      return f.telNumber.trim().length > 0;
  }
};

/* Returnerer norsk feilmelding, eller null når feltene er gyldige.
   Kalles kun når hasContent er true - tomme skjema er ikke en feil. */
export const validate = (type: QrType, f: QrFields): string | null => {
  switch (type) {
    case "url": {
      const normalized = normalizeUrl(f.url);
      try {
        const parsed = new URL(normalized);
        if (!parsed.hostname.includes(".") && parsed.hostname !== "localhost") {
          return "Adressen mangler et gyldig domene, f.eks. din-nettside.no";
        }
      } catch {
        return "Adressen er ikke en gyldig nettadresse";
      }
      return null;
    }
    case "text":
      return null;
    case "wifi":
      if (!f.wifiSsid.trim()) return "Nettverksnavn (SSID) er påkrevd";
      return null;
    case "vcard":
      if (!f.vcardName.trim()) return "Navn er påkrevd for kontaktkort";
      if (f.vcardEmail.trim() && !EMAIL_SHAPE.test(f.vcardEmail.trim())) {
        return "E-postadressen ser ikke gyldig ut";
      }
      if (f.vcardPhone.trim() && !PHONE_CHARS.test(f.vcardPhone.trim())) {
        return "Telefonnummeret kan kun inneholde siffer, mellomrom og +";
      }
      return null;
    case "email":
      if (!EMAIL_SHAPE.test(f.emailTo.trim())) {
        return "Mottakeradressen ser ikke gyldig ut, f.eks. navn@firma.no";
      }
      return null;
    case "sms":
      if (!PHONE_CHARS.test(f.smsNumber.trim())) {
        return "Nummeret kan kun inneholde siffer, mellomrom og +";
      }
      return null;
    case "tel":
      if (!PHONE_CHARS.test(f.telNumber.trim())) {
        return "Nummeret kan kun inneholde siffer, mellomrom og +";
      }
      return null;
  }
};

/* Filnavn-grunnlag uten sensitivt innhold - aldri payload direkte,
   siden Wi-Fi-payload inneholder passord. */
export const filenameBase = (type: QrType, f: QrFields): string => {
  switch (type) {
    case "url": {
      try {
        return new URL(normalizeUrl(f.url)).hostname || "qr-kode";
      } catch {
        return "qr-kode";
      }
    }
    case "text":
      return f.text.trim().slice(0, 30) || "qr-tekst";
    case "wifi":
      return `wifi-${f.wifiSsid.trim()}`;
    case "vcard":
      return `kontakt-${f.vcardName.trim()}`;
    case "email":
      return `epost-${f.emailTo.trim()}`;
    case "sms":
      return `sms-${f.smsNumber.trim()}`;
    case "tel":
      return `tlf-${f.telNumber.trim()}`;
  }
};
