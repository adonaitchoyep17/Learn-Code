import { query } from "../config/db.js";
import { errors } from "../utils/errors.js";
import { verifyToken } from "../utils/jwt.js";
import { toPublicUser } from "../utils/serialize.js";

function readBearer(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string") return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

async function loadUserFromToken(token) {
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  const userId = Number(payload.sub);
  if (!Number.isInteger(userId) || userId < 1) {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  const rows = await query(
    "SELECT id, name, email, role, grade, created_at FROM users WHERE id = ? LIMIT 1",
    [userId],
  );
  if (!rows.length) {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }
  return toPublicUser(rows[0]);
}

export async function requireAuth(req, _res, next) {
  try {
    const token = readBearer(req);
    if (!token) {
      throw errors.unauthorized("Authentification requise.");
    }
    req.user = await loadUserFromToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = readBearer(req);
    if (!token) {
      req.user = null;
      next();
      return;
    }
    req.user = await loadUserFromToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(errors.unauthorized("Authentification requise."));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(errors.forbidden("Accès réservé à un autre rôle."));
      return;
    }
    next();
  };
}
