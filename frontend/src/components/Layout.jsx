import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import { AUTH_EVENT } from "../api/config.js";
import { clearNotFoundShell } from "../ssr/boot.js";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Après le premier rendu, les navigations client doivent refaire un fetch.
    clearNotFoundShell();
  }, [location.pathname]);

  useEffect(() => {
    function onUnauthorized() {
      const next = `${location.pathname}${location.search}`;
      if (location.pathname.startsWith("/connexion")) return;
      navigate(`/connexion?next=${encodeURIComponent(next)}`, { replace: true });
    }
    window.addEventListener(AUTH_EVENT, onUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT, onUnauthorized);
  }, [navigate, location.pathname, location.search]);

  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="site-main" tabIndex={-1}>
        <div className="page">
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  );
}
