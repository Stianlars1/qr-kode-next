import { StrekkodeWordmark } from "../wordmark/wordmark";
import "./crosslink.scss";

export const CrossLink = () => {
  return (
    <section className="crosslink" aria-labelledby="crosslink-title">
      <div className="crosslink__text">
        <h2 id="crosslink-title">Trenger du strekkode i stedet?</h2>
        <p>
          strek-kode.no er søsterverktøyet for EAN-13, CODE128, ISBN og flere
          formater.
        </p>
      </div>
      <a
        href="https://strek-kode.no"
        className="crosslink__button"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Gå til strek-kode.no, søsterverktøyet for strekkoder"
      >
        <StrekkodeWordmark />
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>
    </section>
  );
};
