import { Link, useParams } from "react-router-dom";
import { getCourse } from "../api/courses.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import LessonList from "../components/LessonList.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";

export default function CoursePage() {
  const { slug } = useParams();
  const { data, error, loading } = useAsync(() => getCourse(slug), [slug], `course:${slug}`);
  const crumbs = [
    { href: "/", label: "Accueil" },
    { href: "/cours", label: "Catalogue" },
    { href: `/cours/${slug}`, label: data?.title || "Cours" },
  ];

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <Seo
            title={data.title}
            description={data.description}
            path={`/cours/${data.slug}`}
            type="article"
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "Course",
                name: data.title,
                description: data.description,
                provider: { "@type": "Organization", name: "Learn & Code", url: siteUrl() },
                inLanguage: "fr",
              },
              breadcrumbJsonLd(crumbs, siteUrl()),
            ]}
          />
          <Breadcrumbs items={crumbs} />
          <h1>{data.title}</h1>
          <img
            className="course-cover"
            src={data.image}
            alt={data.imageAlt || `Illustration du parcours ${data.title}`}
            width="960"
            height="540"
          />
          <p className="lede">{data.description}</p>
          <div className="meta">
            <span className="pill">{data.level}</span>
            <span className="pill">{data.lessonCount} leçons</span>
          </div>
          <section className="section">
            <h2>Leçons</h2>
            <LessonList
              lessons={data.lessons}
              lessonHref={(lesson) => `/cours/${data.slug}/lecons/${lesson.slug}`}
            />
          </section>
          {data.quizzes?.length ? (
            <section className="section">
              <h2>Quiz</h2>
              <ul className="plain-list">
                {data.quizzes.map((quiz) => (
                  <li key={quiz.slug}>
                    <Link to={`/cours/${data.slug}/quiz/${quiz.slug}`}>{quiz.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </>
  );
}
