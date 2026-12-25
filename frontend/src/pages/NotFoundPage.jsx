import { Link } from "react-router";
import Seo from "../components/Seo.jsx";
import { NOT_FOUND_HEADING } from "../ssr/boot.js";

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page introuvable"
        description="Cette adresse ne correspond à aucune page de Learn & Code."
        path="/404"
        noindex
      />
      <h1>{NOT_FOUND_HEADING}</h1>
      <p className="lede">Cette adresse ne correspond à aucune page de Learn & Code.</p>
      <Link className="btn btn-primary" to="/">
        Retour à l'accueil
      </Link>
    </>
  );
}
