export function authErrorMessage(error) {
  const code = error?.code;
  const status = error?.status;

  if (status === 429 || code === "RATE_LIMIT" || code === "TOO_MANY_REQUESTS") {
    return error?.message || "Trop de tentatives. Attends un moment puis réessaie.";
  }
  if (code === "CONFLICT") {
    return error?.message || "Un compte existe déjà avec cet e-mail.";
  }
  if (code === "VALIDATION_ERROR") {
    return error?.message || "Vérifie les informations saisies.";
  }
  return error?.message || "Une erreur est survenue. Réessaie dans un instant.";
}
