import { Link } from "react-router-dom";
import CoverMedia from "./CoverMedia.jsx";
import { levelLabel } from "../utils/levels.js";

export default function CourseCard({ course, to, eager = false }) {
  const src = course.imageUrl || course.image;
  const alt = course.imageAlt || `Illustration du parcours ${course.title}`;
  return (
    <article className="card">
      <CoverMedia src={src} alt={alt} eager={eager} />
      <div className="card-body">
        <div className="meta">
          <span className="pill">{levelLabel(course.level)}</span>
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
