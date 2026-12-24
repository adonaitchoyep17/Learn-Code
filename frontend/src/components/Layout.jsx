import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    function onUnauthorized() {
      const next = `${location.pathname}${location.search}`;
      if (location.pathname.startsWith("/connexion")) return;
      navigate(`/connexion?next=${encodeURIComponent(next)}`, { replace: true });
    }
    window.addEventListener("lc-unauthorized", onUnauthorized);
    return () => window.removeEventListener("lc-unauthorized", onUnauthorized);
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
