import { Link, useParams } from "react-router";
import { getAcademySubject } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { keepColon } from "../utils/frTypography.js";
import { GRADE_VALUES } from "../utils/grades.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function AcademySubjectPage() {
  const { levelSlug, subjectSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademySubject(levelSlug, subjectSlug),
    [levelSlug, subjectSlug],
    `academy-subject:${levelSlug}:${subjectSlug}`,
  );

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <Seo
            title={`${data.course.title} ${data.level.label}`}
            description={data.course.description}
            path={`/${levelSlug}/${subjectSlug}`}
            type="article"
          />
          <nav className="crumbs" aria-label="Fil d'Ariane">
            <Link to="/">Accueil</Link>
            <span className="sep">/</span>
            <Link to={`/${levelSlug}`}>{data.level.label}</Link>
            <span className="sep">/</span>
            <span>{data.course.title}</span>
          </nav>
          <div className="lesson-panel">
            <aside className="lesson-intro">
              <span className="badge">
                {data.level.name} · {data.level.label}
              </span>
              <h1>
                {data.course.title} · {data.level.label}
              </h1>
              <p>{data.course.description}</p>
            </aside>
            <ol className="lesson-list">
              {data.course.lessons.map((lesson) => (
                <li key={lesson.id} className={lesson.completed ? "done" : undefined}>
                  <span className="lesson-num">{lesson.completed ? "✓" : lesson.order}</span>
                  <div>
                    <Link className="lesson-title" to={`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`}>
                      {keepColon(lesson.title)}
                      <small>
                        {[lesson.chapter, lesson.durationMinutes != null ? `${lesson.durationMinutes} min` : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </Link>
                    {lesson.hasQuiz ? (
                      <p>
                        <Link className="btn btn-secondary btn-sm" to={`/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`}>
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
          </div>
        </>
      ) : null}
    </>
  );
}
