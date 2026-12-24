import { AppError, sendError } from "../utils/errors.js";

export function notFoundHandler(_req, res) {
  sendError(res, {
    status: 404,
    code: "NOT_FOUND",
    message: "Route introuvable.",
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    sendError(res, err);
    return;
  }

  if (err?.type === "entity.parse.failed") {
    sendError(res, {
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Le corps de la requête n'est pas un JSON valide.",
    });
    return;
  }

  if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
    sendError(res, {
      status: 401,
      code: "UNAUTHORIZED",
      message: "Jeton invalide ou expiré.",
    });
    return;
  }

  console.error(err);
  sendError(res, {
    status: 500,
    code: "INTERNAL",
    message: "Une erreur interne est survenue.",
  });
}
