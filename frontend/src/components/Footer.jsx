import { Link } from "react-router";
import { ACADEMIE_URL } from "../api/config.js";
import { SITE_SLOGAN } from "../seo/site.js";
import { academieHref } from "../utils/academieLinks.js";
import Logo from "./Logo.jsx";

const COLUMNS = [
  {
    title: "Apprendre",
    links: [
      { to: "/cours", label: "Catalogue des cours" },
      { to: "/cours/html-css-debuter", label: "HTML et CSS" },
      { to: "/cours/python-premiers-pas", label: "Python" },
      { to: "/cours/java-premiers-programmes", label: "Java" },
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
              <span>Learn & Code</span>
            </Link>
            <p className="footer-slogan">{SITE_SLOGAN}</p>
            <p>
              Cours de programmation, leçons, quiz et suivi de progression, en français. Les
              révisions scolaires de la 6e à la Terminale sont sur le site L'Académie.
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

          <nav className="footer-col" aria-label="Académie">
            <h2>Académie</h2>
            <ul>
              <li>
                <a href={academieHref(ACADEMIE_URL)} rel="noopener noreferrer">
                  Toutes les classes
                </a>
              </li>
              <li>
                <a href={academieHref(ACADEMIE_URL, "/6e")} rel="noopener noreferrer">
                  Sixième
                </a>
              </li>
              <li>
                <a href={academieHref(ACADEMIE_URL, "/3e")} rel="noopener noreferrer">
                  Troisième
                </a>
              </li>
              <li>
                <a href={academieHref(ACADEMIE_URL, "/terminale")} rel="noopener noreferrer">
                  Terminale
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>© {year} Learn & Code</p>
          <p>Cours de programmation, en français.</p>
        </div>
      </div>
    </footer>
  );
}
