import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page introuvable"
        description="Cette adresse ne correspond à aucune page de Learn & Code."
        path="/404"
        noindex
      />
      <h1>Page introuvable</h1>
      <p className="lede">Cette adresse ne correspond à aucune page de Learn & Code.</p>
      <Link className="btn btn-primary" to="/">
        Retour à l'accueil
      </Link>
    </>
  );
}
