import { Outlet } from "react-router-dom";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";

export default function Layout() {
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
