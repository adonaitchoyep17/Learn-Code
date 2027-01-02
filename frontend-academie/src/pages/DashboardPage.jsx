import { Link } from "react-router";
import { getDashboard } from "../api/academy.js";
import DeleteAccountPanel from "../components/DeleteAccountPanel.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import SubjectGlyph from "../components/SubjectGlyph.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { resumeLessonHref } from "../utils/coursePaths.js";
import { keepColon } from "../utils/frTypography.js";
import { lessonMeta } from "../utils/lessonMeta.js";

const SUBJECT_CLASS = {
  maths: "s-maths",
  "physique-chimie": "s-pc",
  svt: "s-svt",
  informatique: "s-info",
  francais: "s-fr",
  anglais: "s-ang",
};

const SUBJECT_SLUG = {
  maths: "mathematiques",
  "physique-chimie": "physique-chimie",
  svt: "svt",
  informatique: "informatique",
  francais: "francais",
  anglais: "anglais",
};

function firstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "";
}

function StatIcon({ kind }) {
  if (kind === "check") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 5 5 9-10" />
      </svg>
    );
  }
  if (kind === "quiz") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 17h.01" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5c3-1 5-.5 8 1 3-1.5 5-2 8-1v14c-3-1-5-.5-8 1-3-1.5-5-2-8-1V5Z" />
      <path d="M12 6v14" />
    </svg>
  );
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
                  {data.grade
                    ? `Classe de ${data.grade.label} · ${data.grade.cycleLabel}${data.series ? ` · Série ${data.series.label}` : ""}`
                    : "Classe à choisir"}
                </small>
              </div>
            </div>
            <p className="side-group">Mon espace</p>
            <Link to={user?.grade ? (user.series ? `/${user.grade}/${user.series}` : `/${user.grade}`) : "/"}>
              Ma classe
            </Link>
            <Link to="/tableau-de-bord" aria-current="page">
              Tableau de bord
            </Link>
            <Link to="/chat">Chat de classe</Link>
            {user?.role === "admin" ? <Link to="/admin/chat">Modération du chat</Link> : null}
            <p className="side-group">Mes matières</p>
            {subjects.map((subject) => (
              <Link key={subject.courseSlug} className={SUBJECT_CLASS[subject.subject] || ""} to={user?.series ? `/${subject.grade || user?.grade}/${user.series}/${subject.slug}` : `/${subject.grade || user?.grade}/${subject.slug}`}>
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
                <Link
                  className="btn btn-secondary"
                  to={user?.grade ? (user.series ? `/${user.grade}/${user.series}` : `/${user.grade}`) : "/"}
                >
                  Ma classe
                </Link>
                <Link className="btn btn-secondary" to="/chat">
                  Chat de classe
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
              <span className="stat-ico"><StatIcon kind="check" /></span>
              <span>
                <b>{overview?.completedLessons ?? 0}</b>
                <span>leçons terminées</span>
              </span>
            </article>
            <article className="stat-tile butter">
              <span className="stat-ico"><StatIcon kind="quiz" /></span>
              <span>
                <b>{quizAverage != null ? `${quizAverage} %` : "—"}</b>
                <span>moyenne des derniers quiz</span>
              </span>
            </article>
            <article className="stat-tile sky">
              <span className="stat-ico"><StatIcon kind="book" /></span>
              <span>
                <b>{overview?.subjectsCompleted ?? 0}</b>
                <span>matières terminées</span>
              </span>
            </article>

            {resume ? (
              <section className={`resume ${SUBJECT_CLASS[resume.subject] || ""}`}>
                <span className="resume-cover">
                  <SubjectGlyph slug={SUBJECT_SLUG[resume.subject] || resume.slug} />
                </span>
                <div>
                  <small>Reprendre où tu t'es arrêté</small>
                  <h2>{keepColon(resume.lessonTitle)}</h2>
                  <p>
                    {[resume.courseTitle, lessonMeta(resume)].filter(Boolean).join(" · ")}
                  </p>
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
            {subjects.map((subject) => {
              const percent = Math.max(0, Math.min(100, subject.percent || 0));
              return (
                <article key={subject.courseSlug} className={`progress-card ${SUBJECT_CLASS[subject.subject] || ""}`}>
                  <div className="progress-head">
                    <span className="progress-ico">
                      <SubjectGlyph slug={subject.slug || SUBJECT_SLUG[subject.subject]} />
                    </span>
                    <h3>
                      <Link to={user?.series ? `/${user.grade}/${user.series}/${subject.slug}` : `/${user?.grade}/${subject.slug}`}>{subject.title}</Link>
                    </h3>
                  </div>
                  <div className="progress-meta">
                    <span>
                      {subject.completedLessons} / {subject.totalLessons} leçons
                    </span>
                    <b>{percent} %</b>
                  </div>
                  <progress className="subject-progress" max="100" value={percent} aria-label={`Progression ${subject.title}`} />
                  <div className="progress-foot">
                    {subject.lastQuizScore != null ? (
                      <span className="quiz-score">dernier quiz {subject.lastQuizScore} %</span>
                    ) : (
                      <span className="quiz-score is-todo">quiz à faire</span>
                    )}
                    <Link className="link-arrow" to={user?.series ? `/${user.grade}/${user.series}/${subject.slug}` : `/${user?.grade}/${subject.slug}`}>
                      {percent === 100 ? "Revoir" : percent === 0 ? "Commencer" : "Reprendre"}
                    </Link>
                  </div>
                </article>
              );
            })}

            <DeleteAccountPanel />
          </div>
        </div>
      ) : null}
    </>
  );
}
