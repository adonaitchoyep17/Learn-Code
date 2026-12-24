import { Link } from "react-router-dom";

export default function LessonList({ lessons, lessonHref }) {
  return (
    <ol className="lesson-list">
      {lessons.map((lesson) => (
        <li key={lesson.slug}>
          <Link to={lessonHref(lesson)}>
            <span>
              {lesson.order}. {lesson.title}
              {lesson.chapter ? <span className="muted"> · {lesson.chapter}</span> : null}
            </span>
            <span className={lesson.done ? "status-done" : "status-todo"}>
              {lesson.done ? "Terminée" : "À faire"}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
