import { useEffect, useId, useState } from "react";
import { NavLink, Link } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import { useAuth } from "../context/AuthContext.jsx";
import { safeHref } from "../utils/safeUrl.js";
import Logo from "./Logo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navId = useId();
  const learnCodeHref = safeHref(LEARNCODE_URL) || "https://learn-code.example";

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="page">
        <div className="nav">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <Logo />
            <span className="brand-name">
              L'<em>Académie</em>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Navigation principale">
            <NavLink to="/" end onClick={() => setOpen(false)}>
              Accueil
            </NavLink>
            <NavLink to="/6e" onClick={() => setOpen(false)}>
              Classes
            </NavLink>
            <a className="ext" href={learnCodeHref} rel="noopener noreferrer">
              Learn & Code
            </a>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <NavLink className="login" to="/tableau-de-bord">
                  Tableau de bord
                </NavLink>
                <button type="button" className="btn btn-secondary" onClick={() => logout()}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <NavLink className="login" to="/connexion">
                  Connexion
                </NavLink>
                <NavLink className="btn btn-primary" to="/inscription">
                  Inscription
                </NavLink>
              </>
            )}
            <ThemeToggle />
            <button
              type="button"
              className="icon-btn nav-toggle"
              aria-expanded={open}
              aria-controls={navId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="visually-hidden">Menu</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {open ? (
          <nav id={navId} className="mobile-menu" aria-label="Menu mobile">
            <NavLink to="/" end onClick={() => setOpen(false)}>
              Accueil
            </NavLink>
            <NavLink to="/6e" onClick={() => setOpen(false)}>
              Classes
            </NavLink>
            <a href={learnCodeHref} rel="noopener noreferrer" onClick={() => setOpen(false)}>
              Learn & Code
            </a>
            <NavLink to="/tableau-de-bord" onClick={() => setOpen(false)}>
              Tableau de bord
            </NavLink>
            {user ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
              >
                Déconnexion
              </button>
            ) : (
              <>
                <NavLink to="/connexion" onClick={() => setOpen(false)}>
                  Connexion
                </NavLink>
                <NavLink to="/inscription" onClick={() => setOpen(false)}>
                  Inscription
                </NavLink>
              </>
            )}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
