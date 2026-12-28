export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export const errors = {
  validation(message = "Les données envoyées sont invalides.") {
    return new AppError(400, "VALIDATION_ERROR", message);
  },
  unauthorized(message = "Authentification requise.") {
    return new AppError(401, "UNAUTHORIZED", message);
  },
  forbidden(message = "Accès refusé.") {
    return new AppError(403, "FORBIDDEN", message);
  },
  notFound(message = "Ressource introuvable.") {
    return new AppError(404, "NOT_FOUND", message);
  },
  conflict(message = "Cette ressource existe déjà.") {
    return new AppError(409, "CONFLICT", message);
  },
  internal(message = "Une erreur interne est survenue.") {
    return new AppError(500, "INTERNAL", message);
  },
};

export function sendError(res, error) {
  const status = error.status || 500;
  const code = error.code || "INTERNAL";
  const message =
    status === 500 ? "Une erreur interne est survenue." : error.message || "Erreur.";

  res.status(status).json({
    error: { message, code },
  });
}
