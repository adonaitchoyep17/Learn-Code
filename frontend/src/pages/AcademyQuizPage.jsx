import { Link, useParams } from "react-router-dom";
import { getAcademyQuiz, submitAcademyQuiz } from "../api/academy.js";
import QuizForm from "../components/QuizForm.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useAsync } from "../hooks/useAsync.js";

export default function AcademyQuizPage() {
  const { levelSlug, subjectSlug, quizSlug } = useParams();
  const { data, error, loading } = useAsync(
    () => getAcademyQuiz(levelSlug, subjectSlug, quizSlug),
    [levelSlug, subjectSlug, quizSlug],
  );

  return (
    <>
      <StatusMessage loading={loading} error={error} />
      {data ? (
        <>
          <p className="muted">
            <Link to={`/academie/${levelSlug}/${subjectSlug}`}>{data.course.title}</Link>
          </p>
          <h1>{data.quiz.title}</h1>
          <QuizForm
            quiz={data.quiz}
            loginNext={`/academie/${levelSlug}/${subjectSlug}/quiz/${quizSlug}`}
            onSubmit={(answers) => submitAcademyQuiz(levelSlug, subjectSlug, quizSlug, answers)}
          />
        </>
      ) : null}
    </>
  );
}
