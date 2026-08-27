import "./wordmark.scss";

/* Retning A (valgt 27.08.2026): bindestreken i navnet erstattes av fire
   QR-moduler i et 2x2-rutenett. Alltid én farge via currentColor. */
export const Wordmark = ({ className }: { className?: string }) => {
  return (
    <span className={`wordmark ${className ?? ""}`}>
      <span>qr</span>
      <span className="wordmark__modules" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span>kode</span>
    </span>
  );
};

/* Miniversjon av søsterlogoen til krysslenken mot strek-kode.no. */
export const StrekkodeWordmark = () => {
  return (
    <span className="wordmark wordmark--strekkode">
      <span>stre</span>
      <span className="wordmark__bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span>kode</span>
    </span>
  );
};
