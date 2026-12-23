import { createContext, useContext, useState } from "react";

// Authentification de démonstration, 100 % côté navigateur (localStorage).
// Aucun mot de passe n'est stocké ni vérifié : à remplacer par ton API (JWT, Firebase, etc.).
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read("lc_user", null));
  const [enrolled, setEnrolled] = useState(() => read("lc_enrolled", []));

  const signUp = (name, email) => {
    const users = read("lc_users", []);
    if (users.some((u) => u.email === email.toLowerCase())) return "Un compte existe déjà avec cet e-mail. Connectez-vous.";
    const u = { name: name.trim(), email: email.toLowerCase() };
    write("lc_users", [...users, u]); write("lc_user", u); setUser(u);
  };
  const logIn = (email) => {
    const u = read("lc_users", []).find((x) => x.email === email.toLowerCase());
    if (!u) return "Aucun compte avec cet e-mail. Créez-en un d'abord.";
    write("lc_user", u); setUser(u);
  };
  const logOut = () => { write("lc_user", null); setUser(null); };
  const toggleEnroll = (id) => {
    const next = enrolled.includes(id) ? enrolled.filter((x) => x !== id) : [...enrolled, id];
    write("lc_enrolled", next); setEnrolled(next);
  };
  return <Ctx.Provider value={{ user, enrolled, signUp, logIn, logOut, toggleEnroll }}>{children}</Ctx.Provider>;
}
