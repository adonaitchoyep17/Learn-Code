import { Link, useParams } from "react-router";
import { getAcademyQuiz, submitAcademyQuiz } from "../api/academy.js";
import QuizForm from "../components/QuizForm.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { keepColon } from "../utils/frTypography.js";
import { GRADE_VALUES } from "../utils/grades.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function AcademyQuizPage() {
  const { levelSlug, subjectSlug, lessonId, seriesSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademyQuiz(levelSlug, subjectSlug, lessonId, seriesSlug || null),
    [levelSlug, subjectSlug, lessonId, seriesSlug],
    `academy-quiz:${levelSlug}:${seriesSlug || ""}:${subjectSlug}:${lessonId}`,
  );
  const quizPath = seriesSlug
    ? `/${levelSlug}/${seriesSlug}/${subjectSlug}/lecons/${lessonId}/quiz`
    : `/${levelSlug}/${subjectSlug}/lecons/${lessonId}/quiz`;

  if (!GRADE_VALUES.includes(levelSlug)) return <NotFoundPage />;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {data ? (
        <>
          <p className="muted">
            <Link to={seriesSlug ? `/${levelSlug}/${seriesSlug}/${subjectSlug}` : `/${levelSlug}/${subjectSlug}`}>{data.course.title}</Link>
            {" · "}
            <Link to={seriesSlug ? `/${levelSlug}/${seriesSlug}/${subjectSlug}/lecons/${lessonId}` : `/${levelSlug}/${subjectSlug}/lecons/${lessonId}`}>
              {keepColon(data.lesson.title)}
            </Link>
          </p>
          <Seo
            title={`Quiz — ${data.lesson.title}`}
            description={`Quiz d'Académie : ${data.lesson.title}.`}
            path={quizPath}
          />
          <h1>Quiz</h1>
          <QuizForm
            quiz={data.quiz}
            loginNext={quizPath}
            onSubmit={(answers) => submitAcademyQuiz(levelSlug, subjectSlug, data.quiz.id, answers)}
          />
        </>
      ) : null}
    </>
  );
}
