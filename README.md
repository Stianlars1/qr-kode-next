# qr-kode.app

Gratis norsk QR-kodegenerator. Søsterverktøyet til [strek-kode.no](https://strek-kode.no), bygget på samme monokrome designsystem.

## Funksjoner

- Live forhåndsvisning mens du skriver - ingen modal
- Størrelse (256/512/1024 px), feilkorrigering (L/M/Q/H), quiet zone
- PNG-nedlasting i 1x/3x/6x oppløsning, SVG, kopier til utklippstavle
- Valgfri logo i midten av koden (feilkorrigering løftes automatisk til Q)
- Alt genereres i nettleseren - ingenting sendes til noen server
- QR-koden har alltid hvit bakgrunn, også i mørkt tema, for skannbarhet

## Teknisk

- Next.js 14 (App Router), TypeScript, SCSS
- `qrcode.react` for QR-rendering
- Firebase Firestore for anonym bruksstatistikk
- Designtokens delt med strek-kode.no: monokrom skala (hue 0), Geist Sans/Mono, border-først-flater, ease-out-quart-motion

## Utvikling

```bash
npm install
npm run dev
```

Statistikken krever `NEXT_PUBLIC_*`-Firebase-variabler i `.env.local`; uten dem skjules statistikkraden.

## Design

Designsystemet vedlikeholdes i Claude Design-prosjektet "QR-kode Design System". Logoen er retning A: bindestreken i navnet erstattet av fire QR-moduler i et 2x2-rutenett.
