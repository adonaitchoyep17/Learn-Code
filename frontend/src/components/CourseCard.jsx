import { Link } from "react-router-dom";

export default function CourseCard({ course, to }) {
  return (
    <article className="card">
      <img src={course.image} alt="" />
      <div className="card-body">
        <div className="meta">
          <span className="pill">{course.level}</span>
          <span className="pill">{course.lessonCount} leçons</span>
        </div>
        <h3>
          <Link to={to}>{course.title}</Link>
        </h3>
        <p className="muted">{course.description}</p>
      </div>
    </article>
  );
}
