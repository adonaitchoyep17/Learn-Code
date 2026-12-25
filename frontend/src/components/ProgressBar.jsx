export default function ProgressBar({ value, label }) {
  const percent = Math.max(0, Math.min(100, value || 0));
  return (
    <div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={label}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="muted">{percent}%</p>
    </div>
  );
}
