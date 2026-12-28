import { Link } from "react-router";
import Seo from "../components/Seo.jsx";
import { NOT_FOUND_HEADING } from "../ssr/boot.js";

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page introuvable"
        description="Cette adresse ne correspond à aucune page de L'Académie."
        path="/404"
        noindex
      />
      <section className="page-head">
        <div>
          <p className="eyebrow">Erreur 404</p>
          <h1>{NOT_FOUND_HEADING}</h1>
          <p className="lede">Cette adresse ne correspond à aucune page de L'Académie.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/">
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
