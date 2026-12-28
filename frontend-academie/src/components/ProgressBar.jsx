export default function ProgressBar({ value, label }) {
  const percent = Math.max(0, Math.min(100, value || 0));
  return (
    <div>
      <progress className="subject-progress" max="100" value={percent} aria-label={label} />
      <p className="muted">{percent}%</p>
    </div>
  );
}
