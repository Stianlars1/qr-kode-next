import type { Metadata } from "next";

export const BASE_URL = "https://qr-kode.app";

export const mainPageMeta: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: "Lag QR-koder gratis - norsk QR-kodegenerator",
  description:
    "Gratis QR-kodegenerator på norsk. Skriv inn tekst eller lenke, se QR-koden med en gang, og last den ned som PNG eller SVG - uten registrering.",
  applicationName: "QR-kode",
  authors: [{ url: "https://stianlarsen.com", name: "Stian Larsen" }],
  creator: "Stian Larsen",
  publisher: "Stian Larsen",
  category: "Utilities",
  keywords: [
    "QR-kode",
    "QR-kode generator",
    "lag QR-kode",
    "gratis QR-kode",
    "QR-kode med logo",
    "QR-generator på norsk",
    "QR-kode PNG",
    "QR-kode SVG",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "QR-kode",
    locale: "nb_NO",
    title: "Lag QR-koder gratis - norsk QR-kodegenerator",
    description:
      "Skriv inn tekst eller lenke og se QR-koden med en gang. Last ned som PNG eller SVG - helt gratis, uten registrering.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "qr-kode.app - gratis norsk QR-kodegenerator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lag QR-koder gratis - norsk QR-kodegenerator",
    description:
      "Skriv inn tekst eller lenke og se QR-koden med en gang. Last ned som PNG eller SVG - helt gratis, uten registrering.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};
