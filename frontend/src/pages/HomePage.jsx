import { Link } from "react-router-dom";
import { listCourses } from "../api/courses.js";
import CourseCard from "../components/CourseCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function HomePage() {
  const { data, error, loading } = useAsync(() => listCourses({ page: 1, limit: 3 }), []);

  return (
    <>
      <section className="hero">
        <div>
          <p className="pill">Programmation · Collège · Lycée</p>
          <h1>Apprends à coder et révise tes cours, à ton rythme.</h1>
          <p className="lede">
            Learn & Code propose des parcours de programmation et une Académie pour les élèves de
            6e à la Terminale, avec leçons, quiz et suivi de progression.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/cours">
              Voir le catalogue
            </Link>
            <Link className="btn btn-accent" to="/academie">
              Entrer dans l'Académie
            </Link>
          </div>
        </div>
        <div className="panel">
          <h2>Académie</h2>
          <p className="muted">
            Collège (6e, 5e, 4e, 3e) et lycée (2nde, 1ère, Terminale) : mathématiques,
            physique-chimie, SVT, informatique, français et anglais.
          </p>
          <Link className="btn btn-ghost" to="/academie">
            Choisir mon niveau
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Pourquoi Learn & Code</h2>
        <div className="grid grid-3">
          <article className="panel">
            <h3>Des leçons claires</h3>
            <p className="muted">Chaque cours avance leçon après leçon, avec un statut fait / à faire.</p>
          </article>
          <article className="panel">
            <h3>Des quiz corrigés</h3>
            <p className="muted">Tu réponds, tu vois la correction et ton score tout de suite.</p>
          </article>
          <article className="panel">
            <h3>Un tableau de bord</h3>
            <p className="muted">Ta progression s'affiche en pourcentage, cours par cours.</p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Cours de programmation</h2>
        <StatusMessage loading={loading} error={error} empty={!data?.data?.length} emptyText="Aucun cours pour le moment." />
        {data?.data ? (
          <div className="grid grid-3">
            {data.data.map((course) => (
              <CourseCard key={course.id} course={course} to={`/cours/${course.slug}`} />
            ))}
          </div>
        ) : null}
      </section>
    </>
  );
}
