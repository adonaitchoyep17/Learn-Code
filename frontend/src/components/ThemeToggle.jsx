import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextLabel = theme === "night" ? "Passer au thème jour" : "Passer au thème nuit";

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={nextLabel}>
      {theme === "night" ? "Jour" : "Nuit"}
    </button>
  );
}
