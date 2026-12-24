import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { SITE_SLOGAN } from "../seo/site.js";
import { academyRegisterHref } from "../utils/academyCta.js";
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
    title: "Académie",
    links: [
      { to: "/academie", label: "Toutes les classes" },
      { to: "/academie/6e", label: "Sixième" },
      { to: "/academie/3e", label: "Troisième" },
      { to: "/academie/terminale", label: "Terminale" },
    ],
  },
  {
    title: "Compte",
    links: [
      { to: "/connexion", label: "Connexion" },
      { to: "/inscription", label: "Inscription Learn & Code" },
      { to: "/tableau-de-bord", label: "Tableau de bord" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const academyCta = academyRegisterHref(user);
  const columns = COLUMNS.map((column) =>
    column.title === "Académie"
      ? {
          ...column,
          links: [{ to: academyCta, label: "Inscription Académie" }, ...column.links],
        }
      : column,
  );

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
              Cours de programmation et Académie, de la 6e à la Terminale. Leçons, quiz et suivi de
              progression, en français.
            </p>
          </div>

          {columns.map((column) => (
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
        </div>

        <div className="footer-bottom">
          <p>© {year} Learn & Code</p>
          <p>Programmation et révision scolaire, en français.</p>
        </div>
      </div>
    </footer>
  );
}
