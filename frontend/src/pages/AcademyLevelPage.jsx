import { Link, useParams } from "react-router-dom";
import { getAcademyLevel } from "../api/academy.js";
import CourseCard from "../components/CourseCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function AcademyLevelPage() {
  const { levelSlug } = useParams();
  const { data, error, loading } = useAsync(() => getAcademyLevel(levelSlug), [levelSlug]);

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="muted">
            <Link to="/academie">Académie</Link>
          </p>
          <p className="pill">{data.level.cycleLabel}</p>
          <h1>
            {data.level.label === data.level.name
              ? data.level.name
              : `${data.level.name} (${data.level.label})`}
          </h1>
          <p className="lede">{data.level.description}</p>
          <div className="grid grid-3">
            {data.subjects.map((subject) => (
              <CourseCard
                key={subject.id}
                course={subject}
                to={`/academie/${levelSlug}/${subject.slug}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
