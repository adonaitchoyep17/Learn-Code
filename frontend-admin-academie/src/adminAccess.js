export function canModerate(user) {
  return Boolean(user && user.role === "admin" && !user.suspended);
}
