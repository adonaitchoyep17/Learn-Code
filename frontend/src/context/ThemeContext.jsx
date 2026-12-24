import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { THEME_KEY } from "../api/config.js";

const ThemeContext = createContext(null);

function systemTheme() {
  if (typeof window === "undefined") return "day";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
}

function readStoredTheme() {
  try {
    if (typeof localStorage === "undefined") return null;
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "day" || stored === "night") return stored;
  } catch {
    /* ignore */
  }
  return null;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("day");
  const [followsSystem, setFollowsSystem] = useState(true);

  useEffect(() => {
    const stored = readStoredTheme();
    setFollowsSystem(stored === null);
    setThemeState(stored || document.documentElement.getAttribute("data-theme") || systemTheme());
  }, []);

  const themeReady = useRef(false);

  useEffect(() => {
    if (!themeReady.current) {
      themeReady.current = true;
      return;
    }
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!followsSystem) return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setThemeState(systemTheme());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [followsSystem]);

  const value = useMemo(
    () => ({
      theme,
      setTheme(next) {
        setFollowsSystem(false);
        setThemeState(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          /* ignore */
        }
      },
      toggleTheme() {
        const next = theme === "night" ? "day" : "night";
        setFollowsSystem(false);
        setThemeState(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          /* ignore */
        }
      },
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme doit être utilisé dans ThemeProvider");
  return context;
}
