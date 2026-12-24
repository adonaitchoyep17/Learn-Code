import { Link } from "react-router-dom";
import { getAcademyOverview } from "../api/academy.js";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function AcademyPage() {
  const { data, error, loading } = useAsync(() => getAcademyOverview(), []);
  const college = data?.levels.filter((level) => level.cycle === "college") || [];
  const lycee = data?.levels.filter((level) => level.cycle === "lycee") || [];

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="pill">Collège et lycée</p>
          <h1>Académie</h1>
          <p className="lede">{data.intro}</p>
          <p>
            Choisis ta classe, puis une matière. Chaque parcours reprend le même rythme que les
            cours de programmation : leçons ordonnées, statut fait / à faire, quiz corrigé.
          </p>

          <section className="section level-group">
            <h2>Choisir un niveau</h2>
            <h3>Collège</h3>
            <div className="level-picker">
              {college.map((level) => (
                <Link key={level.slug} className="chip" to={`/academie/${level.slug}`}>
                  {level.label === level.name ? level.label : `${level.label} · ${level.name}`}
                </Link>
              ))}
            </div>
            <h3>Lycée</h3>
            <div className="level-picker">
              {lycee.map((level) => (
                <Link key={level.slug} className="chip" to={`/academie/${level.slug}`}>
                  {level.label === level.name ? level.label : `${level.label} · ${level.name}`}
                </Link>
              ))}
            </div>
          </section>

          <section className="section grid grid-2">
            {data.levels.map((level) => (
              <article key={level.slug} className="panel">
                <p className="pill">{level.cycleLabel}</p>
                <h3>
                  <Link to={`/academie/${level.slug}`}>
                    {level.label === level.name ? level.name : `${level.name} (${level.label})`}
                  </Link>
                </h3>
                <p className="muted">{level.description}</p>
              </article>
            ))}
          </section>
        </>
      ) : null}
    </>
  );
}
