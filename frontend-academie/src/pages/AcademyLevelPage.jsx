import { useParams } from "react-router";
import { getAcademyLevel } from "../api/academy.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import CourseCard from "../components/CourseCard.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { GRADE_VALUES } from "../utils/grades.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function AcademyLevelPage() {
  const { levelSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademyLevel(levelSlug),
    [levelSlug],
    `academy-level:${levelSlug}`,
  );
  const title = data
    ? data.level.label === data.level.name
      ? data.level.name
      : `${data.level.name} (${data.level.label})`
    : "Niveau";
  const crumbs = [
    { href: "/", label: "Accueil" },
    { href: `/${levelSlug}`, label: data?.level.label || "Niveau" },
  ];

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <Seo
            title={`Académie ${title}`}
            description={data.level.description}
            path={`/${levelSlug}`}
            jsonLd={[
              breadcrumbJsonLd(crumbs, siteUrl()),
              {
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: `Matières de ${title}`,
                itemListElement: data.subjects.map((subject, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: subject.title,
                  url: `${siteUrl()}/${levelSlug}/${subject.slug}`,
                })),
              },
            ]}
          />
          <Breadcrumbs items={crumbs} />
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
                to={`/${levelSlug}/${subject.slug}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
