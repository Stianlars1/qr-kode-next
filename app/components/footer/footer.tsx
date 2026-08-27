import { FaEnvelope, FaGithub, FaInstagram } from "react-icons/fa";
import "./footer.scss";

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__credit">Laget av Stian Larsen</p>
        <div className="footer__links">
          <a
            href="https://github.com/stianlars1"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub-profilen til Stian Larsen"
          >
            <FaGithub aria-hidden="true" />
            <span>/stianlars1</span>
          </a>
          <a
            href="https://instagram.com/stianlarsen"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram-profilen til Stian Larsen"
          >
            <FaInstagram aria-hidden="true" />
            <span>stianlarsen</span>
          </a>
          <a
            href="mailto:stian.larsen@mac.com"
            aria-label="Send e-post til Stian Larsen"
          >
            <FaEnvelope aria-hidden="true" />
            <span>E-post</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
