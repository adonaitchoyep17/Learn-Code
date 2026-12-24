import { useMemo, useState } from "react";
import { listCourses } from "../api/courses.js";
import CourseCard from "../components/CourseCard.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { CATALOG_LEVELS } from "../utils/levels.js";

export default function CatalogPage() {
  const [page, setPage] = useState(1);
  const [level, setLevel] = useState("");
  const query = useMemo(
    () => ({
      page,
      limit: 12,
      track: "programmation",
      level: level || undefined,
    }),
    [page, level],
  );
  const cacheKey = query.page === 1 && !query.level ? "catalog" : undefined;
  const { data, error, loading } = useAsync(
    () => listCourses(query),
    [query.page, query.level],
    cacheKey,
  );

  const jsonLd = data?.data
    ? [
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Catalogue de cours Learn & Code",
          itemListElement: data.data.map((course, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${siteUrl()}/cours/${course.slug}`,
            name: course.title,
          })),
        },
      ]
    : [];

  return (
    <>
      <Seo
        title="Catalogue de cours de programmation"
        description="Parcours HTML, CSS, JavaScript, Python, Java, C++, Arduino, Git, React et SQL, avec leçons et quiz."
        path="/cours"
        jsonLd={jsonLd}
      />
      <h1>Catalogue de cours</h1>
      <p className="lede">
        Des parcours de programmation : HTML, CSS, JavaScript, Python, Java, C++, Arduino, Git, React
        et SQL.
      </p>

      <div className="filters" role="group" aria-label="Filtrer par niveau">
        {CATALOG_LEVELS.map((item) => (
          <button
            key={item.value || "tous"}
            type="button"
            className="chip"
            aria-pressed={level === item.value}
            onClick={() => {
              setLevel(item.value);
              setPage(1);
            }}
          >
            {item.label}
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