import { useTheme } from "../context/ThemeContext.jsx";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2.6v2.2" />
        <path d="M12 19.2v2.2" />
        <path d="M2.6 12h2.2" />
        <path d="M19.2 12h2.2" />
        <path d="M5.1 5.1l1.6 1.6" />
        <path d="M17.3 17.3l1.6 1.6" />
        <path d="M18.9 5.1l-1.6 1.6" />
        <path d="M6.7 17.3l-1.6 1.6" />
      </g>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M14.6 3.2a8.6 8.6 0 1 0 6.2 14.7A7.1 7.1 0 0 1 14.6 3.2z"
      />
    </svg>
  );
}

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const night = theme === "night";
  const nextLabel = night ? "Passer au thème jour" : "Passer au thème nuit";

  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
    >
      {night ? <MoonIcon /> : <SunIcon />}
      <span className="visually-hidden">{night ? "Nuit" : "Jour"}</span>
    </button>
  );
}
