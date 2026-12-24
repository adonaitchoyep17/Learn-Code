import { Link } from "react-router-dom";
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
        description="Suivi de progression Learn & Code."
        path="/tableau-de-bord"
        noindex
      />
      <h1>Tableau de bord</h1>
      <p className="lede">Bonjour {user?.name}. Voici ta progression, cours par cours.</p>
      <StatusMessage
        loading={loading}
        error={error}
        empty={!loading && !error && !data?.courses?.length}
        emptyText="Tu n'as encore terminé aucune leçon. Commence un cours ou l'Académie."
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
        <Link className="btn btn-primary" to="/cours">
          Catalogue
        </Link>
        <Link className="btn btn-accent" to="/academie">
          Académie
        </Link>
      </div>
    </>
  );
}
