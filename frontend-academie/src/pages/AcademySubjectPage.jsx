import { useParams } from "react-router";
import { getAcademySubject } from "../api/academy.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import CoverMedia from "../components/CoverMedia.jsx";
import LessonList from "../components/LessonList.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { GRADE_VALUES } from "../utils/grades.js";
import NotFoundPage from "./NotFoundPage.jsx";

function chapterLessons(chapter, lessons) {
  if (chapter.lessonIds?.length) {
    const set = new Set(chapter.lessonIds);
    return lessons.filter((lesson) => set.has(lesson.id));
  }
  return lessons.filter((lesson) => chapter.lessonSlugs?.includes(lesson.slug));
}

export default function AcademySubjectPage() {
  const { levelSlug, subjectSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademySubject(levelSlug, subjectSlug),
    [levelSlug, subjectSlug],
    `academy-subject:${levelSlug}:${subjectSlug}`,
  );

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <Seo
            title={`${data.course.title} ${data.level.label}`}
            description={data.course.description}
            path={`/${levelSlug}/${subjectSlug}`}
            type="article"
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "Course",
                name: `${data.course.title} — ${data.level.name}`,
                description: data.course.description,
                provider: { "@type": "Organization", name: "L'Académie", url: siteUrl() },
                inLanguage: "fr",
              },
              breadcrumbJsonLd(
                [
                  { href: "/", label: "Accueil" },
                  { href: `/${levelSlug}`, label: data.level.label },
                  { href: `/${levelSlug}/${subjectSlug}`, label: data.course.title },
                ],
                siteUrl(),
              ),
            ]}
          />
          <Breadcrumbs
            items={[
              { href: "/", label: "Accueil" },
              { href: `/${levelSlug}`, label: data.level.name },
              { label: data.course.title },
            ]}
          />
          <h1>
            {data.course.title} · {data.level.label}
          </h1>
          <CoverMedia
            className="course-cover"
            src={data.course.imageUrl ?? data.course.image}
            alt={
              data.course.imageAlt ||
              `Illustration du parcours ${data.course.title}`
            }
            eager
          />
          <p className="lede">{data.course.description}</p>
          {data.course.chapters.map((chapter) => (
            <section key={chapter.slug} className="section">
              <h2>{chapter.title}</h2>
              <LessonList
                lessons={chapterLessons(chapter, data.course.lessons)}
                lessonHref={(lesson) =>
                  `/${levelSlug}/${subjectSlug}/lecons/${lesson.id}`
                }
                quizHref={(lesson) =>
                  `/${levelSlug}/${subjectSlug}/lecons/${lesson.id}/quiz`
                }
              />
            </section>
          ))}
        </>
      ) : null}
    </>
  );
}
