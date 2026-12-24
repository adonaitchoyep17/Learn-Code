import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>Learn & Code — programmation et Académie collège / lycée, en français.</p>
        <p>
          <Link to="/academie">Académie</Link>
          {" · "}
          <Link to="/cours">Catalogue</Link>
          {" · "}
          <Link to="/connexion">Connexion</Link>
        </p>
      </div>
    </footer>
  );
}
