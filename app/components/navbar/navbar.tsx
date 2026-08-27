import Link from "next/link";
import { About } from "../../features/about/about";
import { Wordmark } from "../wordmark/wordmark";
import "./navbar.scss";

export const Navbar = () => {
  return (
    <header className="navbar">
      <nav className="navbar__inner" aria-label="Hovedmeny">
        <Link href="/" className="navbar__brand" aria-label="QR-kode - til forsiden">
          <Wordmark />
        </Link>
        <About />
      </nav>
    </header>
  );
};
