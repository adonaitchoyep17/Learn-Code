import { useParams } from "react-router-dom";
import { getAcademyLevel } from "../api/academy.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import CourseCard from "../components/CourseCard.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";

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
    { href: "/academie", label: "Académie" },
    { href: `/academie/${levelSlug}`, label: data?.level.label || "Niveau" },
  ];

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <Seo
            title={`Académie ${title}`}
            description={data.level.description}
            path={`/academie/${levelSlug}`}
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
                  url: `${siteUrl()}/academie/${levelSlug}/${subject.slug}`,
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
                to={`/academie/${levelSlug}/${subject.slug}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
