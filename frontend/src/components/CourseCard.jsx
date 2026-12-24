import { Link } from "react-router-dom";

export default function CourseCard({ course, to, eager = false }) {
  const alt = course.imageAlt || `Illustration du parcours ${course.title}`;
  return (
    <article className="card">
      <img
        src={course.image}
        alt={alt}
        width="960"
        height="540"
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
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
