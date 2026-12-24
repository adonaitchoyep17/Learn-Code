import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>Learn & Code — programmation et Académie collège / lycée, en français.</p>
        <nav aria-label="Liens de pied de page">
          <Link to="/cours">Catalogue</Link>
          {" · "}
          <Link to="/academie">Académie</Link>
          {" · "}
          <Link to="/academie/3e">3e</Link>
          {" · "}
          <Link to="/academie/terminale">Terminale</Link>
          {" · "}
          <Link to="/connexion">Connexion</Link>
        </nav>
      </div>
    </footer>
  );
}
