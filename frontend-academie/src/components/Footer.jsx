import { Link } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import { SITE_SLOGAN } from "../seo/site.js";
import Logo from "./Logo.jsx";

const COLUMNS = [
  {
    title: "Classes",
    links: [
      { to: "/6e", label: "Sixième" },
      { to: "/3e", label: "Troisième" },
      { to: "/2nde", label: "Seconde" },
      { to: "/terminale", label: "Terminale" },
    ],
  },
  {
    title: "Compte",
    links: [
      { to: "/connexion", label: "Connexion" },
      { to: "/inscription", label: "Inscription" },
      { to: "/tableau-de-bord", label: "Tableau de bord" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-brand-link">
              <Logo className="footer-mark" />
              <span>L'Académie</span>
            </Link>
            <p className="footer-slogan">{SITE_SLOGAN}</p>
            <p>
              Révisions de la 6e à la Terminale, programme camerounais. Leçons, quiz et suivi de
              progression, en français.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} className="footer-col" aria-label={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <nav className="footer-col" aria-label="Learn and Code">
            <h2>Learn & Code</h2>
            <ul>
              <li>
                <a href={LEARNCODE_URL} rel="noopener noreferrer">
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
