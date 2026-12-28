import { Link } from "react-router";
import { getDashboard } from "../api/academy.js";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { resumeLessonHref } from "../utils/coursePaths.js";

const SUBJECT_CLASS = {
  maths: "s-maths",
  "physique-chimie": "s-pc",
  svt: "s-svt",
  informatique: "s-info",
  francais: "s-fr",
  anglais: "s-ang",
};

function firstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading } = useAsync(() => getDashboard(), [user?.id], undefined);
  const overview = data?.overview;
  const subjects = data?.subjects || [];
  const resume = data?.resume;
  const quizAverage =
    data?.recentQuizzes?.length
      ? Math.round(data.recentQuizzes.reduce((sum, item) => sum + (item.percent || 0), 0) / data.recentQuizzes.length)
      : null;

  return (
    <>
      <Seo title="Tableau de bord" description="Suivi de progression de L'Académie." path="/tableau-de-bord" noindex />
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <div className="dash">
          <aside className="side">
            <div className="side-user">
              <span className="avatar">{firstName(user?.name).slice(0, 1)}</span>
              <div>
                <strong>{firstName(user?.name)}</strong>
                <small>
                  {data.grade ? `Classe de ${data.grade.label} · ${data.grade.cycleLabel}` : "Classe à choisir"}
                </small>
              </div>
            </div>
            <p className="side-group">Mon espace</p>
            <Link to={user?.grade ? `/${user.grade}` : "/"}>Ma classe</Link>
            <Link to="/tableau-de-bord" aria-current="page">
              Tableau de bord
            </Link>
            <p className="side-group">Mes matières</p>
            {subjects.map((subject) => (
              <Link key={subject.courseSlug} className={SUBJECT_CLASS[subject.subject] || ""} to={`/${subject.grade || user?.grade}/${subject.slug}`}>
                <span className="dot" />
                {subject.title}
                <span className="pct">{subject.percent} %</span>
              </Link>
            ))}
          </aside>

          <div className="bento">
            <section className="welcome">
              <p className="eyebrow">Tableau de bord</p>
              <h1>
                Bonjour <em>{firstName(user?.name)}</em>
              </h1>
              <p>
                {user?.grade
                  ? `Classe ${user.grade}. Voici ta progression, matière par matière.`
                  : "Voici ta progression, matière par matière."}
              </p>
              <div className="hero-actions">
                {resume ? (
                  <Link className="btn btn-lime" to={resumeLessonHref(resume.courseSlug, resume.lessonId)}>
                    Reprendre ma leçon
                  </Link>
                ) : null}
                <Link className="btn btn-secondary" to={user?.grade ? `/${user.grade}` : "/"}>
                  Ma classe
                </Link>
              </div>
            </section>

            <section className="ring-card">
              <div className="ring">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle className="track" cx="60" cy="60" r="48" fill="none" strokeWidth="12" />
                  <circle
                    className="val"
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    strokeWidth="12"
                    strokeDasharray={`${Math.max(0, Math.min(100, overview?.percent || 0)) * 3.016} 301.6`}
                  />
                </svg>
                <b>{overview?.percent ?? 0} %</b>
              </div>
              <strong>Progression globale</strong>
              <p>
                {overview?.completedLessons ?? 0} / {overview?.totalLessons ?? 0} leçons terminées
              </p>
            </section>

            <article className="stat-tile mint">
              <b>{overview?.completedLessons ?? 0}</b>
              <span>leçons terminées</span>
            </article>
            <article className="stat-tile butter">
              <b>{quizAverage != null ? `${quizAverage} %` : "—"}</b>
              <span>moyenne des derniers quiz</span>
            </article>
            <article className="stat-tile sky">
              <b>{overview?.subjectsCompleted ?? 0}</b>
              <span>matières terminées</span>
            </article>

            {resume ? (
              <section className="resume">
                <div>
                  <small>Reprendre où tu t'es arrêté</small>
                  <h2>{resume.lessonTitle}</h2>
                  <p>{resume.courseTitle}</p>
                </div>
                <Link className="btn btn-primary" to={resumeLessonHref(resume.courseSlug, resume.lessonId)}>
                  Reprendre
                </Link>
              </section>
            ) : (
              <p className="empty">Tu n'as encore terminé aucune leçon. Choisis ta classe pour commencer.</p>
            )}

            <div className="bento-title">
              <h2>Mes matières</h2>
            </div>
            {subjects.map((subject) => (
              <article key={subject.courseSlug} className={`progress-card ${SUBJECT_CLASS[subject.subject] || ""}`}>
                <div className="progress-head">
                  <h3>
                    <Link to={`/${user?.grade}/${subject.slug}`}>{subject.title}</Link>
                  </h3>
                </div>
                <div className="progress-meta">
                  <span>
                    {subject.completedLessons} / {subject.totalLessons} leçons
                  </span>
                  <b>{subject.percent} %</b>
                </div>
                <div className="bar" aria-hidden="true">
                  <i style={{ width: `${Math.max(0, Math.min(100, subject.percent || 0))}%` }} />
                </div>
                <div className="progress-foot">
                  {subject.lastQuizScore != null ? <span className="quiz-score">dernier quiz {subject.lastQuizScore} %</span> : <span>quiz à faire</span>}
                  <Link className="link-arrow" to={`/${user?.grade}/${subject.slug}`}>
                    {subject.percent === 100 ? "Revoir" : subject.percent === 0 ? "Commencer" : "Reprendre"}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
