export function isWrongPasswordError(error) {
  if (!error || error.status !== 401) return false;
  return /mot de passe/i.test(String(error.message || ""));
}

export function accountDeleteErrorMessage(error) {
  if (error?.status === 429 || error?.code === "RATE_LIMIT" || error?.code === "TOO_MANY_REQUESTS") {
    return "Trop de tentatives. Attends un moment puis réessaie.";
  }
  if (error?.status === 400 || error?.code === "VALIDATION_ERROR") {
    return error?.message || "Saisis ton mot de passe pour confirmer la suppression.";
  }
  if (isWrongPasswordError(error)) {
    return "Mot de passe incorrect. Ton compte n'a pas été supprimé.";
  }
  if (error?.status === 401) {
    return "Ta session a expiré. Reconnecte-toi pour supprimer le compte.";
  }
  return error?.message || "La suppression du compte a échoué. Réessaie dans un instant.";
}
