import { Link } from "react-router";
import { LEARNCODE_URL } from "../api/config.js";
import { getAcademyOverview } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { absoluteUrl, SITE_DESCRIPTION, SITE_SLOGAN, siteUrl } from "../seo/site.js";

export default function HomePage() {
  const { data, error, loading } = useAsync(() => getAcademyOverview(), [], "academy");
  const college = data?.levels.filter((level) => level.cycle === "college") || [];
  const lycee = data?.levels.filter((level) => level.cycle === "lycee") || [];

  const jsonLd = data
    ? [
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "L'Académie",
          url: siteUrl(),
          logo: absoluteUrl("/icon-512.png"),
          slogan: SITE_SLOGAN,
          description: SITE_DESCRIPTION,
        },
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Niveaux de l'Académie",
          itemListElement: data.levels.map((level, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: `${level.name} (${level.label})`,
            url: `${siteUrl()}/${level.slug}`,
          })),
        },
      ]
    : [];

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <Seo
            title="Toujours prêt à coder le futur"
            description={SITE_DESCRIPTION}
            path="/"
            jsonLd={jsonLd}
          />
          <p className="pill">Collège et lycée · programme camerounais</p>
          <h1>L'Académie, de la 6e à la Terminale</h1>
          <p className="hero-slogan">{SITE_SLOGAN}</p>
          <p className="lede">{data.intro}</p>
          <p>
            Choisis ta classe, puis une matière. Chaque parcours reprend le même rythme : leçons
            ordonnées, statut fait / à faire, quiz corrigé.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/inscription">
              Créer un compte élève
            </Link>
            <a className="btn btn-ghost" href={LEARNCODE_URL} rel="noopener noreferrer">
              Aller sur Learn & Code
            </a>
          </div>

          <section className="section level-group">
            <h2>Choisir un niveau</h2>
            <h3>Collège</h3>
            <div className="level-picker">
              {college.map((level) => (
                <Link key={level.slug} className="chip" to={`/${level.slug}`}>
                  {level.label === level.name ? level.label : `${level.label} · ${level.name}`}
                </Link>
              ))}
            </div>
            <h3>Lycée</h3>
            <div className="level-picker">
              {lycee.map((level) => (
                <Link key={level.slug} className="chip" to={`/${level.slug}`}>
                  {level.label === level.name ? level.label : `${level.label} · ${level.name}`}
                </Link>
              ))}
            </div>
          </section>

          <section className="section grid grid-2">
            {data.levels.map((level) => (
              <article key={level.slug} className="panel">
                <p className="pill">{level.cycleLabel}</p>
                <h3>
                  <Link to={`/${level.slug}`}>
                    {level.label === level.name ? level.name : `${level.name} (${level.label})`}
                  </Link>
                </h3>
                <p className="muted">{level.description}</p>
              </article>
            ))}
          </section>
        </>
      ) : null}
    </>
  );
}
