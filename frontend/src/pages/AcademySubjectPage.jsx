import { Link, useParams } from "react-router-dom";
import { getAcademySubject } from "../api/academy.js";
import Breadcrumbs, { breadcrumbJsonLd } from "../components/Breadcrumbs.jsx";
import LessonList from "../components/LessonList.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { siteUrl } from "../seo/site.js";

export default function AcademySubjectPage() {
  const { levelSlug, subjectSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademySubject(levelSlug, subjectSlug),
    [levelSlug, subjectSlug],
    `academy-subject:${levelSlug}:${subjectSlug}`,
  );

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <Seo
            title={`${data.course.title} ${data.level.label}`}
            description={data.course.description}
            path={`/academie/${levelSlug}/${subjectSlug}`}
            type="article"
            jsonLd={[
              {
                "@context": "https://schema.org",
                "@type": "Course",
                name: `${data.course.title} — ${data.level.name}`,
                description: data.course.description,
                provider: { "@type": "Organization", name: "Learn & Code", url: siteUrl() },
                inLanguage: "fr",
              },
              breadcrumbJsonLd(
                [
                  { href: "/", label: "Accueil" },
                  { href: "/academie", label: "Académie" },
                  { href: `/academie/${levelSlug}`, label: data.level.label },
                  { href: `/academie/${levelSlug}/${subjectSlug}`, label: data.course.title },
                ],
                siteUrl(),
              ),
            ]}
          />
          <Breadcrumbs
            items={[
              { href: "/", label: "Accueil" },
              { href: "/academie", label: "Académie" },
              { href: `/academie/${levelSlug}`, label: data.level.name },
              { label: data.course.title },
            ]}
          />
          <h1>
            {data.course.title} · {data.level.label}
          </h1>
          <img
            className="course-cover"
            src={data.course.image}
            alt={data.course.imageAlt || `Illustration du parcours ${data.course.title}`}
            width="960"
            height="540"
          />
          <p className="lede">{data.course.description}</p>
          {data.course.chapters.map((chapter) => (
            <section key={chapter.slug} className="section">
              <h2>{chapter.title}</h2>
              <LessonList
                lessons={data.course.lessons.filter((lesson) =>
                  chapter.lessonSlugs.includes(lesson.slug),
                )}
                lessonHref={(lesson) =>
                  `/academie/${levelSlug}/${subjectSlug}/lecons/${lesson.slug}`
                }
              />
            </section>
          ))}
          <section className="section">
            <h2>Quiz</h2>
            <ul className="plain-list">
              {data.course.quizzes.map((quiz) => (
                <li key={quiz.slug}>
                  <Link to={`/academie/${levelSlug}/${subjectSlug}/quiz/${quiz.slug}`}>
                    {quiz.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </>
  );
}
