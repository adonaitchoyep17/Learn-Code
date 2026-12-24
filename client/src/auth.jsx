import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setUser((await api("/auth/me")).user);
        setEnrolled(await api("/me/enrollments"));
      } catch {
        setUser(null);
        setEnrolled([]);
      }
      setReady(true);
    })();
  }, []);

  const start = async (path, body) => {
    const r = await api(path, { method: "POST", body });
    setUser(r.user);
    setEnrolled(await api("/me/enrollments"));
  };
  const signUp = (name, email, password) => start("/auth/register", { name, email, password });
  const logIn = (email, password) => start("/auth/login", { email, password });
  const logOut = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* cookie déjà absent */ }
    setUser(null);
    setEnrolled([]);
  };
  const toggleEnroll = async (course) => {
    const has = enrolled.includes(course.id);
    await api(`/courses/${course.id}/enroll`, { method: has ? "DELETE" : "POST" });
    setEnrolled(has ? enrolled.filter((x) => x !== course.id) : [...enrolled, course.id]);
  };
  return <Ctx.Provider value={{ user, ready, enrolled, signUp, logIn, logOut, toggleEnroll }}>{children}</Ctx.Provider>;
}
