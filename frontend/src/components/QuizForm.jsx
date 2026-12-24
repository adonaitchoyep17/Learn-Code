import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function QuizForm({ quiz, onSubmit, loginNext }) {
  const { user } = useAuth();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!user) {
      setError("Connecte-toi pour enregistrer ton score.");
      return;
    }
    setPending(true);
    try {
      const data = await onSubmit(answers);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {quiz.questions.map((question, index) => {
        const detail = result?.details.find((item) => item.questionId === question.id);
        return (
          <fieldset key={question.id} className="quiz-card">
            <legend>
              {index + 1}. {question.prompt}
            </legend>
            {question.choices.map((choice) => {
              const selected = (detail?.given || answers[question.id]) === choice.id;
              let extra = "";
              if (detail) {
                if (choice.id === detail.correctChoiceId) extra = " is-correct";
                else if (selected) extra = " is-wrong";
              }
              return (
                <label key={choice.id} className={`choice${extra}`}>
                  <input
                    type="radio"
                    name={question.id}
                    value={choice.id}
                    checked={answers[question.id] === choice.id}
                    disabled={Boolean(result)}
                    onChange={() =>
                      setAnswers((current) => ({ ...current, [question.id]: choice.id }))
                    }
                    required
                  />
                  <span>{choice.text}</span>
                </label>
              );
            })}
          </fieldset>
        );
      })}

      {error ? (
        <p className="alert alert-error" role="alert">
          {error}{" "}
          {!user ? <Link to={`/connexion?next=${encodeURIComponent(loginNext)}`}>Se connecter</Link> : null}
        </p>
      ) : null}

      {result ? (
        <p className="alert alert-ok" role="status">
          Score : {result.score} / {result.total}
        </p>
      ) : (
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Correction…" : "Valider le quiz"}
        </button>
      )}
    </form>
  );
}
