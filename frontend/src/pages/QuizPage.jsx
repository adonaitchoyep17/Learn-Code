import { Link, useParams } from "react-router";
import { getLesson, getLessonQuiz, submitQuiz } from "../api/courses.js";
import QuizForm from "../components/QuizForm.jsx";
import Seo from "../components/Seo.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function QuizPage() {
  const { slug, lessonId } = useParams();
  const lessonState = useAsync(() => getLesson(lessonId), [lessonId], `lesson:${slug}:${lessonId}`);
  const quizState = useAsync(() => getLessonQuiz(lessonId), [lessonId], `quiz:${slug}:${lessonId}`);
  const loading = lessonState.loading || quizState.loading;
  const error = lessonState.error || quizState.error;
  const courseSlug = lessonState.data?.lesson?.courseSlug || slug;
  const quizPath = `/cours/${courseSlug}/lecons/${lessonId}/quiz`;

  return (
    <>
      <StatusMessage loading={loading} error={error} notFoundPage />
      {lessonState.data && quizState.data ? (
        <>
          <p className="muted">
            <Link to={`/cours/${courseSlug}`}>{courseSlug}</Link>
            {" · "}
            <Link to={`/cours/${courseSlug}/lecons/${lessonId}`}>{lessonState.data.lesson.title}</Link>
          </p>
          <Seo
            title={`Quiz — ${lessonState.data.lesson.title}`}
            description={`Quiz du cours sur Learn & Code.`}
            path={quizPath}
          />
          <h1>Quiz</h1>
          <QuizForm
            quiz={quizState.data.quiz}
            loginNext={quizPath}
            onSubmit={(answers) => submitQuiz(quizState.data.quiz.id, answers)}
          />
        </>
      ) : null}
    </>
  );
}