import { useEffect, useId, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { academyRegisterHref } from "../utils/academyCta.js";
import Logo from "./Logo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/cours", label: "Cours" },
  { to: "/academie", label: "Académie", academie: true },
  { to: "/tableau-de-bord", label: "Tableau de bord" },
];

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navId = useId();

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Logo />
          <span className="visually-hidden">Learn & Code, accueil</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls={navId}
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>

        <nav id={navId} className={`site-nav${open ? " is-open" : ""}`} aria-label="Navigation principale">
          <ul className="nav-list">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  className={link.academie ? "nav-academie" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            {user ? (
              <li>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                >
                  Déconnexion
                </button>
              </li>
            ) : (
              <>
                <li>
                  <NavLink to="/connexion" onClick={() => setOpen(false)}>
                    Connexion
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/inscription" onClick={() => setOpen(false)}>
                    Inscription
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to={academyRegisterHref(user)}
                    className="nav-academie"
                    onClick={() => setOpen(false)}
                  >
                    Inscription Académie
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
