import { useEffect } from "react";
import { useLocation } from "react-router";
import { ACADEMIE_URL } from "../api/config.js";
import Seo from "../components/Seo.jsx";
import { academieRedirectUrl } from "../utils/academieLinks.js";

export default function AcademieRedirectPage() {
  const location = useLocation();
  const target = academieRedirectUrl(ACADEMIE_URL, location.pathname);

  useEffect(() => {
    window.location.replace(target);
  }, [target]);

  return (
    <>
      <Seo
        title="L'Académie"
        description="Les révisions scolaires de la 6e à la Terminale sont sur le site L'Académie."
        path={location.pathname}
        noindex
      />
      <h1>L'Académie</h1>
      <p className="lede">Les parcours de la 6e à la Terminale sont sur le site L'Académie.</p>
      <p>
        <a className="btn btn-accent" href={target} rel="noopener noreferrer">
          Continuer vers L'Académie
        </a>
      </p>
    </>
  );
}
