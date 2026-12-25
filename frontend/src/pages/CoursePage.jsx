import { useParams } from "react-router";
import { getCourse } from "../api/courses.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import CoverMedia from "../components/CoverMedia.jsx";
import LessonList from "../components/LessonList.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";
import { levelLabel } from "../utils/levels.js";

export default function CoursePage() {
  const { slug } = useParams();
  const { data, error, loading } = useAsync(() => getCourse(slug), [slug], `course:${slug}`);
  const course = data?.course;
  const lessons = data?.lessons;
  const crumbs = [
    { href: "/", label: "Accueil" },
    { href: "/cours", label: "Catalogue" },
    { href: `/cours/${slug}`, label: course?.title || "Cours" },
  ];

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {course && lessons ? (
        <>
          <Seo
            title={course.title}
            description={course.description}
            path={`/cours/${course.slug}`}
            type="article"
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "Course",
                name: course.title,
                description: course.description,
                provider: { "@type": "Organization", name: "Learn & Code", url: siteUrl() },
                inLanguage: "fr",
              },
              breadcrumbJsonLd(crumbs, siteUrl()),
            ]}
          />
          <Breadcrumbs items={crumbs} />
          <h1>{course.title}</h1>
          <CoverMedia
            className="course-cover"
            src={course.imageUrl}
            alt={course.imageAlt || `Illustration du parcours ${course.title}`}
            eager
          />
          <p className="lede">{course.description}</p>
          <div className="meta">
            <span className="pill">{levelLabel(course.level)}</span>
            <span className="pill">{(course.lessonCount ?? lessons.length)} leçons</span>
          </div>
          <section className="section">
            <h2>Leçons</h2>
            <LessonList
              lessons={lessons}
              lessonHref={(lesson) => `/cours/${course.slug}/lecons/${lesson.id}`}
              quizHref={(lesson) => `/cours/${course.slug}/lecons/${lesson.id}/quiz`}
            />
          </section>
        </>
      ) : null}
    </>
  );
}