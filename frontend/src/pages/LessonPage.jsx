import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { completeLesson, getLesson } from "../api/courses.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import MarkdownContent from "../components/MarkdownContent.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";

export default function LessonPage() {
  const { slug, lessonSlug } = useParams();
  const { user } = useAuth();
  const { data, error, loading } = useAsync(
    () => getLesson(slug, lessonSlug),
    [slug, lessonSlug],
    `lesson:${slug}:${lessonSlug}`,
  );
  const [done, setDone] = useState(false);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    setDone(false);
    setActionError(null);
  }, [slug, lessonSlug]);

  async function markDone() {
    setActionError(null);
    try {
      await completeLesson(slug, lessonSlug);
      setDone(true);
    } catch (err) {
      setActionError(err.message);
    }
  }

  const isDone = done || data?.lesson?.done;

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <article>
          <Seo
            title={data.lesson.title}
            description={`Leçon « ${data.lesson.title} » du cours ${data.course.title} sur Learn & Code.`}
            path={`/cours/${slug}/lecons/${lessonSlug}`}
            type="article"
            jsonLd={[
              breadcrumbJsonLd(
                [
                  { href: "/", label: "Accueil" },
                  { href: "/cours", label: "Catalogue" },
                  { href: `/cours/${slug}`, label: data.course.title },
                  { href: `/cours/${slug}/lecons/${lessonSlug}`, label: data.lesson.title },
                ],
                siteUrl(),
              ),
            ]}
          />
          <Breadcrumbs
            items={[
              { href: "/", label: "Accueil" },
              { href: "/cours", label: "Catalogue" },
              { href: `/cours/${data.course.slug}`, label: data.course.title },
              { label: data.lesson.title },
            ]}
          />
          <h1>{data.lesson.title}</h1>
          <p className={isDone ? "status-done" : "status-todo"}>{isDone ? "Terminée" : "À faire"}</p>
          <MarkdownContent source={data.lesson.content} />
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
              <Link className="btn btn-primary" to={`/connexion?next=${encodeURIComponent(`/cours/${slug}/lecons/${lessonSlug}`)}`}>
                Connecte-toi pour enregistrer ta progression
              </Link>
            )}
          </div>
          <nav className="lesson-nav section" aria-label="Navigation entre leçons">
            {data.previous ? (
              <Link className="btn btn-ghost" to={`/cours/${slug}/lecons/${data.previous.slug}`}>
                ← {data.previous.title}
              </Link>
            ) : null}
            {data.next ? (
              <Link className="btn btn-ghost" to={`/cours/${slug}/lecons/${data.next.slug}`}>
                {data.next.title} →
              </Link>
            ) : null}
          </nav>
        </article>
      ) : null}
    </>
  );
}
