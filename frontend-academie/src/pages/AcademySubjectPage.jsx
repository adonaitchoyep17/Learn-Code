import { Link, useParams } from "react-router";
import { getAcademySeries, getAcademySubject } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import PageBanner from "../components/PageBanner.jsx";
import SubjectGlyph from "../components/SubjectGlyph.jsx";
import { classFond, subjectFond, subjectToneClass } from "../utils/fonds.js";
import { useAsync } from "../hooks/useAsync.js";
import { keepColon } from "../utils/frTypography.js";
import { lessonMeta } from "../utils/lessonMeta.js";
import { GRADE_VALUES, gradeNeedsSeries } from "../utils/grades.js";
import { subjectPath } from "../utils/coursePaths.js";
import NotFoundPage from "./NotFoundPage.jsx";

function subjectSeoDescription(data) {
  const description = data.course.description || "";
  const unofficial = data.course.referenceStructure || data.subject.referenceStructure;
  if (!unofficial || /structure de référence, non officielle/i.test(description)) return description;
  return `${data.subject.title} — structure de référence, non officielle. ${description}`;
}

export default function AcademySubjectPage() {
  const params = useParams();
  const levelSlug = params.levelSlug;
  const seriesMode = gradeNeedsSeries(levelSlug) && !params.seriesSlug;
  const seriesSlug = params.seriesSlug || null;
  const subjectSlug = seriesMode ? null : params.seriesSlug ? params.subjectSlug : params.subjectSlug;
  const resolvedSeries = seriesMode ? params.subjectSlug : seriesSlug;

  const { data, error, loading } = useAsync(
    () =>
      seriesMode
        ? getAcademySeries(levelSlug, resolvedSeries)
        : getAcademySubject(levelSlug, subjectSlug, resolvedSeries && gradeNeedsSeries(levelSlug) ? resolvedSeries : null),
    [levelSlug, resolvedSeries, subjectSlug, seriesMode],
    seriesMode
      ? `academy-series:${levelSlug}:${resolvedSeries}`
      : `academy-subject:${levelSlug}:${resolvedSeries || ""}:${subjectSlug}`,
  );

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  if (seriesMode) {
    return (
      <>
        <StatusMessage loading={loading} error={error} notFoundPage />
        {data ? (
          <>
            <Seo
              title={`${data.level.label} ${data.series.label}`}
              description={`Série ${data.series.label} — ${data.series.name}. Programme officiel.`}
              path={`/${levelSlug}/${resolvedSeries}`}
              preload={classFond(levelSlug)}
            />
            <nav className="crumbs" aria-label="Fil d'Ariane">
              <Link to="/">Accueil</Link>
              <span className="sep">/</span>
              <Link to={`/${levelSlug}`}>{data.level.label}</Link>
              <span className="sep">/</span>
              <span>Série {data.series.label}</span>
            </nav>
            <PageBanner image={classFond(levelSlug)} tone="tone-lycee">
              <span className="badge badge-lycee">{data.level.exam || data.level.cycleLabel}</span>
              <h1>
                Série {data.series.label} <em className="display-italic">{data.series.name}</em>
              </h1>
              <p className="lede">
                {data.level.name}. Choisis une matière du programme officiel.
              </p>
            </PageBanner>
            <div className="subject-grid">
              {data.subjects.map((subject) => (
                <Link
                  key={subject.slug}
                  className="subject-card"
                  to={`/${levelSlug}/${resolvedSeries}/${subject.slug}`}
                >
                  <div className="subject-cover">
                    <span className="lvl">
                      {data.level.label} · {data.series.label}
                    </span>
                    <SubjectGlyph slug={subject.slug} />
                  </div>
                  <div className="subject-body">
                    <div className="subject-meta">
                      <span className="badge">{subject.lessonCount} leçons</span>
                      {subject.optional ? <span className="badge">Option</span> : null}
                      {subject.referenceStructure ? (
                        <span className="badge">Structure de référence, non officielle</span>
                      ) : null}
                      <span className="badge">{subject.contentReady ? "Disponible" : "Bientôt disponible"}</span>
                    </div>
                    <h3>{subject.title}</h3>
                    <p>{subject.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : null}
      </>
    );
  }

  const base = subjectPath(levelSlug, subjectSlug, gradeNeedsSeries(levelSlug) ? resolvedSeries : null);

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <Seo
            title={`${data.course.title} ${data.level.label}`}
            description={subjectSeoDescription(data)}
            path={base}
            type="article"
            preload={subjectFond(data.subject.slug, data.subject.title, levelSlug)}
          />
          <nav className="crumbs" aria-label="Fil d'Ariane">
            <Link to="/">Accueil</Link>
            <span className="sep">/</span>
            <Link to={`/${levelSlug}`}>{data.level.label}</Link>
            {data.series ? (
              <>
                <span className="sep">/</span>
                <Link to={`/${levelSlug}/${data.series.slug}`}>Série {data.series.label}</Link>
              </>
            ) : null}
            <span className="sep">/</span>
            <span>{data.subject.title}</span>
          </nav>
          <PageBanner
            image={subjectFond(data.subject.slug, data.subject.title, levelSlug)}
            tone={subjectToneClass(data.subject.slug, data.subject.title) || (data.level.cycle === "lycee" ? "tone-lycee" : "tone-college")}
          >
            <span className="badge">
              {data.level.name} · {data.level.label}
              {data.series ? ` · ${data.series.label}` : ""}
            </span>
            <h1>{data.subject.title}</h1>
            {data.course.referenceStructure || data.subject.referenceStructure ? (
              <p className="badge">Structure de référence, non officielle</p>
            ) : null}
            <p className="lede">{data.course.description}</p>
            {data.course.contentReady ? null : <p className="badge">Bientôt disponible</p>}
          </PageBanner>
          <div className="lesson-panel lesson-panel-solo">
            {data.course.contentReady ? (
              <ol className="lesson-list">
                {data.course.lessons.map((lesson) => (
                  <li key={lesson.id} className={lesson.completed ? "done" : undefined}>
                    <span className="lesson-num">{lesson.completed ? "✓" : lesson.order}</span>
                    <div>
                      <Link className="lesson-title" to={`${base}/lecons/${lesson.id}`}>
                        {keepColon(lesson.title)}
                        {lessonMeta(lesson) ? <small>{lessonMeta(lesson)}</small> : null}
                      </Link>
                      {lesson.hasQuiz ? (
                        <p>
                          <Link className="btn btn-secondary btn-sm" to={`${base}/lecons/${lesson.id}/quiz`}>
                            Quiz de fin de parcours
                          </Link>
                        </p>
                      ) : null}
                    </div>
                    {lesson.completed != null ? (
                      <span className={`status ${lesson.completed ? "status-done" : "status-todo"}`}>
                        {lesson.completed ? "Terminée" : "À faire"}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="outline">
                <p>Les leçons rédigées de cette matière seront bientôt disponibles. Voici le programme officiel.</p>
                {(data.course.outline || []).map((chapter) => (
                  <section key={chapter.title}>
                    <h2>
                      {chapter.title}
                      {chapter.term ? <small> · Trimestre {chapter.term}</small> : null}
                    </h2>
                    <ol>
                      {chapter.lessons.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </>
  );
}
