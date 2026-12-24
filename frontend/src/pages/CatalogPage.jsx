import { useMemo, useState } from "react";
import { listCourses } from "../api/courses.js";
import CourseCard from "../components/CourseCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

const LEVELS = ["", "Débutant", "Intermédiaire"];

export default function CatalogPage() {
  const [page, setPage] = useState(1);
  const [level, setLevel] = useState("");
  const query = useMemo(() => ({ page, limit: 6, level: level || undefined }), [page, level]);
  const { data, error, loading } = useAsync(() => listCourses(query), [query.page, query.level]);

  return (
    <>
      <h1>Catalogue de cours</h1>
      <p className="lede">Des parcours de programmation, du premier HTML jusqu'à SQL et React.</p>

      <div className="filters" role="group" aria-label="Filtrer par niveau">
        {LEVELS.map((item) => (
          <button
            key={item || "tous"}
            type="button"
            className="chip"
            aria-pressed={level === item}
            onClick={() => {
              setLevel(item);
              setPage(1);
            }}
          >
            {item || "Tous les niveaux"}
          </button>
        ))}
      </div>

      <StatusMessage
        loading={loading}
        error={error}
        empty={!loading && !error && !data?.data?.length}
        emptyText="Aucun cours ne correspond à ce filtre."
      />

      {data?.data ? (
        <>
          <div className="grid grid-3">
            {data.data.map((course) => (
              <CourseCard key={course.id} course={course} to={`/cours/${course.slug}`} />
            ))}
          </div>
          <div className="pager section">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Page précédente
            </button>
            <p className="muted">
              Page {data.pagination.page} / {data.pagination.totalPages}
            </p>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Page suivante
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
