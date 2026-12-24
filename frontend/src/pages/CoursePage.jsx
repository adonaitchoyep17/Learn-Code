import { Link, useParams } from "react-router-dom";
import { getCourse } from "../api/courses.js";
import LessonList from "../components/LessonList.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function CoursePage() {
  const { slug } = useParams();
  const { data, error, loading } = useAsync(() => getCourse(slug), [slug]);

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="muted">
            <Link to="/cours">Catalogue</Link>
          </p>
          <h1>{data.title}</h1>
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
