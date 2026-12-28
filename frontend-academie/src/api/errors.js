/**
 * @param {unknown} error
 * @returns {boolean}
 */
export function isNotFoundError(error) {
  if (!error || typeof error !== "object") return false;
  return error.status === 404 || error.code === "NOT_FOUND";
}
