import { Link, useParams } from "react-router";
import { getAcademyLevel } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { GRADE_OPTIONS, GRADE_VALUES } from "../utils/grades.js";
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
          <div className="page-head">
            <div>
              <span className={`badge ${data.level.cycle === "lycee" ? "badge-lycee" : "badge-college"}`}>
                {data.level.cycleLabel}
              </span>
              <h1>
                {data.level.name} <em className="display-italic">({data.level.label})</em>
              </h1>
              <p className="lede">{data.level.description}</p>
            </div>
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
          </div>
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
                    <span>Voir les leçons</span>
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

function SubjectGlyph({ slug }) {
  const common = { className: "subject-glyph", viewBox: "0 0 64 64", "aria-hidden": true };
  if (slug === "mathematiques") {
    return (
      <svg {...common}>
        <path d="M18 46V18h10c8 0 12 5 12 11s-4 11-12 11H18" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    );
  }
  if (slug === "physique-chimie") {
    return (
      <svg {...common}>
        <path d="M26 12h12M30 12v16L18 50h28L34 28V12" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    );
  }
  if (slug === "svt") {
    return (
      <svg {...common}>
        <path d="M32 50V28M32 28c-10-2-16-10-16-18 10 2 16 10 16 18Zm0 0c10-2 16-10 16-18-10 2-16 10-16 18Z" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    );
  }
  if (slug === "informatique") {
    return (
      <svg {...common}>
        <rect x="12" y="16" width="40" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M24 52h16" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    );
  }
  if (slug === "francais") {
    return (
      <svg {...common}>
        <path d="M16 16h14v32H16zM34 16h14v32H34z" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M14 22h28v18H28l-8 8v-8h-6z" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
