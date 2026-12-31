import { Link } from "react-router";
import { ACADEMIE_URL } from "../api/config.js";
import { listCourses } from "../api/courses.js";
import { getSiteStats } from "../api/stats.js";
import CourseCard from "../components/CourseCard.jsx";
import HeroVisual from "../components/HeroVisual.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { absoluteUrl, SITE_DESCRIPTION, SITE_SLOGAN, siteUrl } from "../seo/site.js";
import { ACADEMIE_LEVELS, academieHref } from "../utils/academieLinks.js";

const FAQ = [
  {
    q: "Learn & Code s'adresse à qui ?",
    a: "Aux personnes qui débutent en programmation et veulent avancer avec des leçons courtes et des quiz.",
  },
  {
    q: "Où trouver les révisions scolaires ?",
    a: "Les parcours de la 6e à la Terminale sont sur le site L'Académie, distinct de Learn & Code.",
  },
  {
    q: "Faut-il un compte pour lire une leçon ?",
    a: "Non. La lecture est libre. Un compte sert à enregistrer les leçons terminées, les scores de quiz et le tableau de bord.",
  },
  {
    q: "Les chiffres affichés viennent d'où ?",
    a: "Ils comptent les cours, leçons et quiz réellement présents dans le catalogue actuel de Learn & Code.",
  },
];

export default function HomePage() {
  const courses = useAsync(() => listCourses({ page: 1, limit: 3 }), [], "home-courses");
  const stats = useAsync(() => getSiteStats(), [], "stats");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Learn & Code",
      url: siteUrl(),
      logo: absoluteUrl("/icon-512.png"),
      slogan: SITE_SLOGAN,
      description: SITE_DESCRIPTION,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Learn & Code",
      url: siteUrl(),
      inLanguage: "fr",
      slogan: SITE_SLOGAN,
      description: SITE_DESCRIPTION,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];

  return (
    <>
      <Seo
        title="Toujours prêt à coder le futur"
        description={SITE_DESCRIPTION}
        path="/"
        jsonLd={jsonLd}
      />

      <section className="hero hero-home reveal">
        <div>
          <p className="pill">Programmation</p>
          <h1>Apprends à coder, à ton rythme.</h1>
          <p className="hero-slogan">{SITE_SLOGAN}</p>
          <p className="lede">
            Des parcours clairs pour débuter en programmation. Tu avances leçon après leçon, puis tu
            vérifies avec un quiz.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/cours">
              Voir le catalogue
            </Link>
            <a className="btn btn-accent" href={academieHref(ACADEMIE_URL)} rel="noopener noreferrer">
              Aller sur L'Académie
            </a>
          </div>
          {stats.data ? (
            <ul className="stat-row">
              <li>
                <strong>{stats.data.courses}</strong>
                <span>cours de code</span>
              </li>
              <li>
                <strong>{stats.data.lessons}</strong>
                <span>leçons</span>
              </li>
              <li>
                <strong>{stats.data.quizzes}</strong>
                <span>quiz</span>
              </li>
            </ul>
          ) : null}
        </div>
        <HeroVisual />
      </section>

      <section className="section reveal">
        <h2>Comment ça marche</h2>
        <ol className="steps">
          <li>
            <span>1</span>
            <h3>Choisis un parcours</h3>
            <p className="muted">Un cours de programmation, du HTML au SQL.</p>
          </li>
          <li>
            <span>2</span>
            <h3>Lis la leçon</h3>
            <p className="muted">Un contenu court, avec l'essentiel et un mini-exercice.</p>
          </li>
          <li>
            <span>3</span>
            <h3>Vérifie avec un quiz</h3>
            <p className="muted">Tu vois la correction, ton score, puis ta progression.</p>
          </li>
        </ol>
      </section>

      <section className="section reveal">
        <div className="section-head">
          <h2>Cours de programmation</h2>
          <Link to="/cours">Tout le catalogue</Link>
        </div>
        <StatusMessage
          loading={courses.loading}
          error={courses.error}
          empty={!courses.data?.data?.length}
          emptyText="Aucun cours pour le moment."
        />
        {courses.data?.data ? (
          <div className="grid grid-3">
            {courses.data.data.map((course, index) => (
              <CourseCard
                key={course.id}
                course={course}
                to={`/cours/${course.slug}`}
                eager={index === 0}
              />
            ))}
          </div>
        ) : null}
      </section>

      <section className="section academy-band reveal">
        <div className="section-head">
          <h2>L'Académie, de la 6e à la Terminale</h2>
          <a href={academieHref(ACADEMIE_URL)} rel="noopener noreferrer">
            Ouvrir L'Académie
          </a>
        </div>
        <p className="lede">
          Les révisions scolaires (mathématiques, physique-chimie, SVT, informatique, français,
          anglais) ont leur propre site, leurs propres comptes et leur propre suivi. Choisis ta
          classe pour ouvrir la page correspondante.
        </p>
        <div className="level-track">
          {ACADEMIE_LEVELS.map((level) => (
            <a
              key={level.slug}
              className="level-tile"
              href={academieHref(ACADEMIE_URL, `/${level.slug}`)}
              rel="noopener noreferrer"
            >
              <span className="pill">{level.cycleLabel}</span>
              <strong>{level.label}</strong>
              <span>{level.name}</span>
            </a>
          ))}
        </div>
        <p>
          <a className="btn btn-accent" href={academieHref(ACADEMIE_URL)} rel="noopener noreferrer">
            Entrer dans L'Académie
          </a>
        </p>
      </section>

      <section className="section reveal">
        <h2>Questions fréquentes</h2>
        <div className="faq">
          {FAQ.map((item) => (
            <details key={item.q} className="panel">
              <summary>{item.q}</summary>
              <p className="muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band reveal">
        <h2>Prêt à commencer ?</h2>
        <p>Ouvre un cours de programmation, ou rejoins L'Académie sur son site dédié.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/cours">
            Parcourir les cours
          </Link>
          <a className="btn btn-accent" href={academieHref(ACADEMIE_URL)} rel="noopener noreferrer">
            Aller sur L'Académie
          </a>
        </div>
      </section>
    </>
  );
}
