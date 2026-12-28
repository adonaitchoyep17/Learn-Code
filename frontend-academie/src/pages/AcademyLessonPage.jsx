import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { completeAcademyLesson, getAcademyLesson } from "../api/academy.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import MarkdownContent from "../components/MarkdownContent.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { keepColon } from "../utils/frTypography.js";
import { lessonMeta } from "../utils/lessonMeta.js";
import { GRADE_VALUES } from "../utils/grades.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function AcademyLessonPage() {
  const { levelSlug, subjectSlug, lessonId, seriesSlug } = useParams();
  const { user } = useAuth();
  const { data, error, loading } = useAsync(
    () => getAcademyLesson(levelSlug, subjectSlug, lessonId, seriesSlug || null),
    [levelSlug, subjectSlug, lessonId, seriesSlug],
    `academy-lesson:${levelSlug}:${seriesSlug || ""}:${subjectSlug}:${lessonId}`,
  );
  const [done, setDone] = useState(false);
  const [actionError, setActionError] = useState(null);
  const coursePath = seriesSlug
    ? `/${levelSlug}/${seriesSlug}/${subjectSlug}`
    : `/${levelSlug}/${subjectSlug}`;
  const lessonPath = `${coursePath}/lecons/${lessonId}`;

  useEffect(() => {
    setDone(false);
    setActionError(null);
  }, [lessonId]);

  async function markDone() {
    setActionError(null);
    try {
      await completeAcademyLesson(levelSlug, subjectSlug, lessonId);
      setDone(true);
    } catch (err) {
      setActionError(err.message);
    }
  }

  const isDone = done || data?.lesson?.completed;

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data?.lesson ? (
        <article className="lesson-article">
          <Seo
            title={`${data.lesson.title} — ${data.course.title} ${data.level?.label || ""}`}
            description={`Leçon d'Académie : ${data.lesson.title}.`}
            path={lessonPath}
            type="article"
            jsonLd={[
              breadcrumbJsonLd(
                [
                  { href: "/", label: "Accueil" },
                  { href: `/${levelSlug}`, label: data.level?.label || levelSlug },
                  { href: coursePath, label: data.course.title },
                  { href: lessonPath, label: data.lesson.title },
                ],
                siteUrl(),
              ),
            ]}
          />
          <Breadcrumbs
            items={[
              { href: "/", label: "Accueil" },
              { href: `/${levelSlug}`, label: data.level?.name || levelSlug },
              { href: coursePath, label: data.course.title },
              { label: data.lesson.title },
            ]}
          />
          <h1>{keepColon(data.lesson.title)}</h1>
          {lessonMeta(data.lesson) ? <p className="muted">{lessonMeta(data.lesson)}</p> : null}
          <p className={isDone ? "status-done" : "status-todo"}>{isDone ? "Terminée" : "À faire"}</p>
          <MarkdownContent source={data.lesson.content} />
          {data.lesson.hasQuiz ? (
            <p className="section">
              <Link className="btn btn-secondary" to={`${lessonPath}/quiz`}>
                Passer le quiz
              </Link>
            </p>
          ) : null}
          {actionError ? (
            <p className="alert alert-error" role="alert">
              {actionError}
            </p>
          ) : null}
          <div className="row-actions section">
            {user ? (
              <button type="button" className="btn btn-primary" onClick={markDone} disabled={isDone}>
                {isDone ? "Leçon terminée" : "Marquer comme terminée"}
              </button>
            ) : (
              <Link className="btn btn-primary" to={`/connexion?next=${encodeURIComponent(lessonPath)}`}>
                Connecte-toi pour enregistrer ta progression
              </Link>
            )}
          </div>
          <nav className="lesson-nav section" aria-label="Navigation entre leçons">
            {data.prevLessonId ? (
              <Link
                className="btn btn-ghost"
                to={`${coursePath}/lecons/${data.prevLessonId}`}
              >
                ← Leçon précédente
              </Link>
            ) : null}
            {data.nextLessonId ? (
              <Link
                className="btn btn-ghost"
                to={`${coursePath}/lecons/${data.nextLessonId}`}
              >
                Leçon suivante →
              </Link>
            ) : null}
          </nav>
        </article>
      ) : null}
    </>
  );
}
