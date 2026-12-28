import { Link } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import { useAuth } from "../context/AuthContext.jsx";
import { SITE_SLOGAN } from "../seo/site.js";
import { safeHref } from "../utils/safeUrl.js";
import Logo from "./Logo.jsx";

export default function Footer() {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const learnCodeHref = safeHref(LEARNCODE_URL) || "https://learn-code.example";

  return (
    <footer className="site-footer">
      <div className="page footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <Logo />
              <span className="brand-name">
                L'<em>Académie</em>
              </span>
            </Link>
            <p className="footer-slogan">{SITE_SLOGAN}</p>
            <p>Révisions de la 6e à la Terminale, programme camerounais. Leçons, quiz et suivi de progression, en français.</p>
          </div>
          <nav aria-label="Classes">
            <h2>Classes</h2>
            <ul>
              <li><Link to="/6e">Sixième</Link></li>
              <li><Link to="/3e">Troisième</Link></li>
              <li><Link to="/2nde">Seconde</Link></li>
              <li><Link to="/terminale">Terminale</Link></li>
            </ul>
          </nav>
          <nav aria-label="Compte">
            <h2>Compte</h2>
            <ul>
              {user ? null : (
                <>
                  <li><Link to="/connexion">Connexion</Link></li>
                  <li><Link to="/inscription">Inscription</Link></li>
                </>
              )}
              <li><Link to="/tableau-de-bord">Tableau de bord</Link></li>
            </ul>
          </nav>
          <nav aria-label="Learn and Code">
            <h2>Learn & Code</h2>
            <ul>
              <li>
                <a href={learnCodeHref} rel="noopener noreferrer">
                  Cours de programmation
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© {year} L'Académie</p>
          <p>Révision scolaire, en français.</p>
        </div>
      </div>
    </footer>
  );
}
