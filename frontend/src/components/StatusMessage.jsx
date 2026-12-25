import { isNotFoundError } from "../api/errors.js";
import NotFoundPage from "../pages/NotFoundPage.jsx";

/**
 * Affiche chargement / erreur / vide.
 * `notFoundPage` : uniquement pour une ressource de route (cours, leçon, quiz).
 * Une 404 d'API sur l'accueil, le catalogue ou le tableau de bord reste une alerte.
 */
export default function StatusMessage({
  loading,
  error,
  empty,
  emptyText,
  notFoundPage = false,
}) {
  if (notFoundPage && isNotFoundError(error)) return <NotFoundPage />;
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
