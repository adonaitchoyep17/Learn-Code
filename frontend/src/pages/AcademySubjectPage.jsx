import { Link, useParams } from "react-router-dom";
import { getAcademySubject } from "../api/academy.js";
import LessonList from "../components/LessonList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function AcademySubjectPage() {
  const { levelSlug, subjectSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademySubject(levelSlug, subjectSlug),
    [levelSlug, subjectSlug],
  );

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="muted">
            <Link to="/academie">Académie</Link>
            {" · "}
            <Link to={`/academie/${levelSlug}`}>{data.level.name}</Link>
          </p>
          <h1>
            {data.course.title} · {data.level.label}
          </h1>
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
