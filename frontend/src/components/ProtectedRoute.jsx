import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <p className="loading">Chargement…</p>;
  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/connexion?next=${encodeURIComponent(next)}`} replace />;
  }
  return children;
}
