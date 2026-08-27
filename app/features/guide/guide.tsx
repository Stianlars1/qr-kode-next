import "./guide.scss";

/* Visible FAQ answers must stay in sync with the FAQPage JSON-LD in layout.tsx. */
export const FAQ_ITEMS = [
  {
    q: "Hvordan lager jeg en QR-kode?",
    a: "Velg hva koden skal inneholde, fyll inn feltene, og last ned QR-koden som PNG eller SVG. Forhåndsvisningen oppdateres mens du skriver. Det tar under ett minutt og krever ingen registrering.",
  },
  {
    q: "Hvilke innholdstyper støttes?",
    a: "Sju typer: nettside, fritekst, Wi-Fi (nettverksnavn, kryptering og passord), kontaktkort (vCard), e-post, SMS og telefonnummer. Velg type øverst i generatoren, så får du egne felt for hver av dem.",
  },
  {
    q: "Kan jeg endre farge og form på QR-koden?",
    a: "Ja. Du kan velge modulform (firkantet, avrundet eller prikker), hjørnestil på de tre store posisjonsmerkene, og fritt velge forgrunnsfarge. Bakgrunnen er alltid hvit, og en kontrastvakt blokkerer nedlasting hvis fargen har for lav kontrast til å kunne skannes.",
  },
  {
    q: "Er QR-kodegeneratoren gratis?",
    a: "Ja, qr-kode.app er helt gratis. Du kan lage og laste ned så mange QR-koder du vil, uten registrering og uten vannmerker. Kodene kan brukes fritt - også kommersielt.",
  },
  {
    q: "Hva er en QR-kode?",
    a: "En QR-kode er en todimensjonal strekkode bygget opp av små firkantede moduler. Den kan inneholde lenker, tekst, telefonnummer og mer, og leses på et øyeblikk med mobilkameraet.",
  },
  {
    q: "Hva er feilkorrigering?",
    a: "Feilkorrigering gjør at QR-koden kan skannes selv om deler av den er skjult eller skadet. Nivåene går fra lav (L) til høy (H). Høyere nivå tåler mer, men gir en tettere kode med plass til mindre innhold.",
  },
  {
    q: "Hva er quiet zone, og trenger jeg den?",
    a: "Quiet zone er den hvite margen rundt QR-koden. Skannere bruker den til å finne koden, så behold margen på - spesielt på trykk og mot mørke bakgrunner.",
  },
  {
    q: "Bør jeg velge PNG eller SVG?",
    a: "PNG passer til skjerm, dokumenter og sosiale medier - velg 6x-oppløsning for trykk. SVG er vektorbasert og kan skaleres fritt uten kvalitetstap, og passer best i designverktøy og profesjonell trykksak.",
  },
  {
    q: "Kan jeg legge en logo i QR-koden?",
    a: "Ja, du kan laste opp en logo som legges i midten av koden. Feilkorrigeringen løftes automatisk til kvartil (Q) slik at koden fortsatt kan skannes. Test alltid koden med mobilen etterpå.",
  },
  {
    q: "Slutter QR-koden å virke etter en stund?",
    a: "Nei. Koden genereres i nettleseren din og peker direkte på innholdet du skrev inn. Det er ingen tjeneste bak som kan stenge, så koden virker så lenge lenken den peker til finnes.",
  },
];

const LEVEL_ROWS = [
  { name: "Lav (L)", desc: "Tåler ca. 7 % skade. Mest plass til innhold - fint til lange lenker på skjerm." },
  { name: "Middels (M)", desc: "Tåler ca. 15 % skade. Standardvalget som passer de aller fleste." },
  { name: "Kvartil (Q)", desc: "Tåler ca. 25 % skade. Brukes automatisk når du legger logo i koden." },
  { name: "Høy (H)", desc: "Tåler ca. 30 % skade. Til krevende miljøer - små etiketter, utendørs, emballasje." },
];

export const Guide = () => {
  return (
    <div className="guide">
      <section className="guide__columns">
        <section className="guide__block" aria-labelledby="guide-nivaer">
          <h2 id="guide-nivaer">Velg riktig feilkorrigering</h2>
          <dl className="guide__table">
            {LEVEL_ROWS.map((row) => (
              <div className="guide__row" key={row.name}>
                <dt>{row.name}</dt>
                <dd>{row.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="guide__block" aria-labelledby="guide-faq">
          <h2 id="guide-faq">Ofte stilte spørsmål</h2>
          <div className="guide__faq">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </section>

      <section className="guide__columns guide__columns--three">
        <section className="guide__block" aria-labelledby="guide-steg">
          <h2 id="guide-steg">Slik lager du en QR-kode - steg for steg</h2>
          <ol className="guide__steps">
            <li>Velg innholdstype og fyll inn feltene - forhåndsvisningen oppdateres mens du skriver.</li>
            <li>Tilpass form og farge om du vil, og juster størrelse, feilkorrigering og marg.</li>
            <li>Last ned som PNG eller SVG, eller kopier koden rett inn i dokumentet ditt.</li>
          </ol>
        </section>

        <section className="guide__block" aria-labelledby="guide-print">
          <h2 id="guide-print">Skal du skrive ut QR-koden?</h2>
          <p>
            Last ned PNG i 6x-oppløsning (ca. 300 DPI) eller bruk SVG, og
            behold den hvite margen rundt koden. Skriv ut på lys bakgrunn, og
            test alltid utskriften med mobilkameraet før du tar den i bruk.
          </p>
        </section>

        <section className="guide__block" aria-labelledby="guide-personvern">
          <h2 id="guide-personvern">Hva skjer med det du skriver inn?</h2>
          <p>
            Ingenting forlater nettleseren din. QR-koden genereres lokalt på
            din maskin, uten sporing av innholdet og uten noen tjeneste i
            mellom - derfor virker kodene for alltid.
          </p>
        </section>
      </section>
    </div>
  );
};
