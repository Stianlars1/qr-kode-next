import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { Footer } from "./components/footer/footer";
import { Navbar } from "./components/navbar/navbar";
import { FAQ_ITEMS } from "./features/guide/guide";
import { BASE_URL, mainPageMeta } from "./metadata";

import "./components/ui/button.scss";
import "./globals.css";

export const metadata: Metadata = mainPageMeta;

const webApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "QR-kode",
  alternateName: "QR-kodegenerator",
  url: BASE_URL,
  inLanguage: "nb",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "NOK" },
  description:
    "Gratis QR-kodegenerator på norsk. Lag QR-koder for nettside, Wi-Fi, kontaktkort og mer, tilpass form og farge, og last dem ned som PNG eller SVG - uten registrering.",
  featureList:
    "Sju innholdstyper (nettside, fritekst, Wi-Fi, kontaktkort/vCard, e-post, SMS, telefon), live forhåndsvisning, modulform og hjørnestil, valgfri forgrunnsfarge med kontrastvakt, feilkorrigeringsnivå L/M/Q/H, quiet zone, PNG i 1x/3x/6x oppløsning, SVG-nedlasting, kopier til utklippstavle, logo i midten",
  author: {
    "@type": "Person",
    name: "Stian Larsen",
    url: "https://stianlarsen.com",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nb">
      <body className={`${GeistSans.className} ${GeistMono.variable}`}>
        <Navbar />
        {children}
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(webApplicationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </body>
    </html>
  );
}
