import { Link, useParams } from "react-router";
import { getAcademyLevel } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { GRADE_OPTIONS, GRADE_VALUES } from "../utils/grades.js";
import PageBanner from "../components/PageBanner.jsx";
import SubjectGlyph from "../components/SubjectGlyph.jsx";
import { classFond } from "../utils/fonds.js";
import NotFoundPage from "./NotFoundPage.jsx";

const SUBJECT_CLASS = {
  mathematiques: "s-maths",
  "physique-chimie": "s-pc",
  svt: "s-svt",
  informatique: "s-info",
  francais: "s-fr",
  anglais: "s-ang",
};

export default function AcademyLevelPage() {
  const { levelSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademyLevel(levelSlug),
    [levelSlug],
    `academy-level:${levelSlug}`,
  );

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  const title = data
    ? data.level.label === data.level.name
      ? data.level.name
      : `${data.level.name} (${data.level.label})`
    : "Niveau";

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <Seo
            title={`Académie ${title}`}
            description={data.level.description}
            path={`/${levelSlug}`}
            preload={classFond(levelSlug)}
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: `Matières de ${title}`,
                itemListElement: data.subjects.map((subject, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: subject.title,
                  url: `${siteUrl()}/${levelSlug}/${subject.slug}`,
                })),
              },
            ]}
          />
          <nav className="crumbs" aria-label="Fil d'Ariane">
            <Link to="/">Accueil</Link>
            <span className="sep">/</span>
            <span>{data.level.label}</span>
          </nav>
          <PageBanner
            image={classFond(levelSlug)}
            tone={data.level.cycle === "lycee" ? "tone-lycee" : "tone-college"}
            aside={
              <nav className="level-switch" aria-label="Changer de classe">
                {GRADE_OPTIONS.map((option) => (
                  <Link
                    key={option.value}
                    to={`/${option.value}`}
                    aria-current={option.value === levelSlug ? "page" : undefined}
                  >
                    {option.registerLabel || option.label}
                  </Link>
                ))}
              </nav>
            }
          >
            <span className={`badge ${data.level.cycle === "lycee" ? "badge-lycee" : "badge-college"}`}>
              {data.level.cycleLabel}
            </span>
            <h1>
              {data.level.name} <em className="display-italic">({data.level.label})</em>
            </h1>
            <p className="lede">{data.level.description}</p>
          </PageBanner>
          {data.series?.length ? (
            <div className="subject-grid">
              {data.series.map((series) => (
                <Link key={series.slug} className="subject-card" to={`/${levelSlug}/${series.slug}`}>
                  <div className="subject-body">
                    <div className="subject-meta">
                      <span className="badge">Série {series.label}</span>
                      {series.contentReady ? (
                        <span className="badge">Leçons disponibles</span>
                      ) : (
                        <span className="badge">Bientôt disponible</span>
                      )}
                    </div>
                    <h3>
                      Série {series.label} · {series.name}
                    </h3>
                    <p>{series.subjectCount} matières au programme officiel.</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
          <div className="subject-grid">
            {data.subjects.map((subject) => (
              <Link
                key={subject.slug}
                className={`subject-card ${SUBJECT_CLASS[subject.slug] || ""}`}
                to={`/${levelSlug}/${subject.slug}`}
              >
                <div className="subject-cover">
                  <span className="lvl">
                    {data.level.name} · {data.level.label}
                  </span>
                  <SubjectGlyph slug={subject.slug} />
                </div>
                <div className="subject-body">
                  <div className="subject-meta">
                    <span className="badge">{data.level.label}</span>
                    {subject.lessonCount != null ? (
                      <span className="badge">{subject.lessonCount} leçons</span>
                    ) : null}
                  </div>
                  <h3>{subject.title}</h3>
                  <p>{subject.description}</p>
                  <div className="subject-foot">
                    <span>{subject.contentReady ? "Voir les leçons" : "Bientôt disponible"}</span>
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          )}
        </>
      ) : null}
    </>
  );
}
