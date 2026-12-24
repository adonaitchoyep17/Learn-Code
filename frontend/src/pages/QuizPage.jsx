import { Link, useParams } from "react-router-dom";
import { getQuiz, submitQuiz } from "../api/courses.js";
import QuizForm from "../components/QuizForm.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function QuizPage() {
  const { slug, quizSlug } = useParams();
  const { data, error, loading } = useAsync(() => getQuiz(slug, quizSlug), [slug, quizSlug]);

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="muted">
            <Link to={`/cours/${data.course.slug}`}>{data.course.title}</Link>
          </p>
          <h1>{data.quiz.title}</h1>
          <QuizForm
            quiz={data.quiz}
            loginNext={`/cours/${slug}/quiz/${quizSlug}`}
            onSubmit={(answers) => submitQuiz(slug, quizSlug, answers)}
          />
        </>
      ) : null}
    </>
  );
}
