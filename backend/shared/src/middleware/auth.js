import { findUserById } from "../models/user.model.js";
import { findActiveSession, touchSession } from "../models/session.model.js";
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

  if (payload.typ && payload.typ !== "access") {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  const userId = Number(payload.sub);
  if (!Number.isInteger(userId) || userId < 1) {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  const userRow = await findUserById(userId);
  if (!userRow) {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  if (Number(payload.ver ?? 0) !== Number(userRow.token_version ?? 0)) {
    throw errors.unauthorized("Jeton invalide ou expiré.");
  }

  if (payload.sid) {
    const session = await findActiveSession(payload.sid, userId);
    if (!session) {
      throw errors.unauthorized("Session expirée ou révoquée.");
    }
    await touchSession(payload.sid);
  }

  if (userRow.suspended_at) {
    throw errors.forbidden("Compte suspendu.");
  }

  const user = toPublicUser(userRow);
  user.tokenVersion = Number(userRow.token_version ?? 0);
  return { user, sessionId: payload.sid || null };
}

export async function requireAuth(req, _res, next) {
  try {
    const token = readBearer(req);
    if (!token) {
      throw errors.unauthorized("Authentification requise.");
    }
    const { user, sessionId } = await loadUserFromToken(token);
    req.user = user;
    req.sessionId = sessionId;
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
      req.sessionId = null;
      next();
      return;
    }
    const { user, sessionId } = await loadUserFromToken(token);
    req.user = user;
    req.sessionId = sessionId;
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
