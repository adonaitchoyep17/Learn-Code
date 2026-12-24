import { isNotFoundError } from "../api/errors.js";
import NotFoundPage from "../pages/NotFoundPage.jsx";

export default function StatusMessage({ loading, error, empty, emptyText }) {
  if (isNotFoundError(error)) return <NotFoundPage />;
  if (loading) return <p className="loading">Chargement…</p>;
  if (error) {
    return (
      <p className="alert alert-error" role="alert">
        {error.message || "Impossible de charger ces données."}
      </p>
    );
  }
  if (empty) return <p className="empty">{emptyText}</p>;
  return null;
}
