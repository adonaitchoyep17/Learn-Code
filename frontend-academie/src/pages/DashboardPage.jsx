import { Link } from "react-router";
import { getProgress } from "../api/progress.js";
import ProgressBar from "../components/ProgressBar.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { courseHomeHref, resumeLessonHref } from "../utils/coursePaths.js";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading } = useAsync(() => getProgress(), [user?.id]);

  return (
    <>
      <Seo
        title="Tableau de bord"
        description="Suivi de progression de L'Académie."
        path="/tableau-de-bord"
        noindex
      />
      <h1>Tableau de bord</h1>
      <p className="lede">
        Bonjour {user?.name}
        {user?.grade ? ` · classe ${user.grade}` : ""}. Voici ta progression, matière par matière.
      </p>
      <StatusMessage
        loading={loading}
        error={error}
        empty={!loading && !error && !data?.courses?.length}
        emptyText="Tu n'as encore terminé aucune leçon. Choisis ta classe pour commencer."
      />
      {data?.courses?.length ? (
        <div className="grid">
          {data.courses.map((course) => (
            <article key={course.courseId ?? course.slug} className="panel">
              <h2>
                <Link to={courseHomeHref(course.slug)}>{course.title}</Link>
              </h2>
              <p className="muted">
                {course.completedLessons} / {course.totalLessons} leçons
                {course.lastQuizScore != null ? ` · dernier quiz ${course.lastQuizScore} %` : null}
              </p>
              <ProgressBar value={course.percent} label={`Progression ${course.title}`} />
              {course.lastLessonId ? (
                <p className="section">
                  <Link
                    className="btn btn-primary"
                    to={resumeLessonHref(course.slug, course.lastLessonId)}
                  >
                    Reprendre
                  </Link>
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
      <div className="hero-actions section">
        <Link className="btn btn-primary" to={user?.grade ? `/${user.grade}` : "/"}>
          {user?.grade ? "Ma classe" : "Choisir une classe"}
        </Link>
      </div>
    </>
  );
}
