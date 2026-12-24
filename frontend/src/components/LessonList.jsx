import { Link } from "react-router-dom";

export default function LessonList({ lessons, lessonHref, quizHref }) {
  return (
    <ol className="lesson-list">
      {lessons.map((lesson) => {
        const completed = lesson.completed ?? lesson.done;
        return (
          <li key={lesson.id ?? lesson.slug}>
            <Link to={lessonHref(lesson)}>
              <span>
                {lesson.order}. {lesson.title}
                {lesson.chapter ? <span className="muted"> · {lesson.chapter}</span> : null}
              </span>
              <span className={completed ? "status-done" : "status-todo"}>
                {completed ? "Terminée" : "À faire"}
              </span>
            </Link>
            {lesson.hasQuiz && quizHref ? (
              <Link className="quiz-inline" to={quizHref(lesson)}>
                Quiz de fin de parcours
              </Link>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}