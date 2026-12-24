import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <>
      <h1>Page introuvable</h1>
      <p className="lede">Cette adresse ne correspond à aucune page de Learn & Code.</p>
      <Link className="btn btn-primary" to="/">
        Retour à l'accueil
      </Link>
    </>
  );
}
