import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { q } from "./db.js";
import { config } from "./config.js";
import { readCookie, serializeCookie } from "./cookies.js";

const dummyHash = bcrypt.hashSync("learn-and-code-dummy-password", 12);
const COOKIE = config.cookieName;

export const hashPassword = (pw) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw, hash) => bcrypt.compare(pw, hash || dummyHash);

export const sign = (u) =>
  jwt.sign({ sub: String(u.id) }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    issuer: config.jwtIssuer,
    audience: config.jwtAudience,
  });

function cookieOpts(maxAgeMs) {
  return {
    maxAgeMs,
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    domain: config.cookieDomain,
  };
}

export function setSession(res, user) {
  res.setHeader("Set-Cookie", serializeCookie(COOKIE, sign(user), cookieOpts(config.sessionMaxAgeMs)));
}

export function clearSession(res) {
  res.setHeader("Set-Cookie", serializeCookie(COOKIE, "", cookieOpts(0)));
}

function readToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  return readCookie(req, COOKIE);
}

export async function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ error: "Authentification requise" });
  let sub;
  try {
    ({ sub } = jwt.verify(token, config.jwtSecret, { issuer: config.jwtIssuer, audience: config.jwtAudience }));
  } catch {
    clearSession(res);
    return res.status(401).json({ error: "Session invalide" });
  }
  try {
    const { rows } = await q("SELECT id, name, email, role FROM users WHERE id = $1", [sub]);
    if (!rows[0]) {
      clearSession(res);
      return res.status(401).json({ error: "Session invalide" });
    }
    req.user = rows[0];
    req.authVia = (req.headers.authorization || "").startsWith("Bearer ") ? "bearer" : "cookie";
    next();
  } catch (e) {
    next(e);
  }
}

export const requireAdmin = (req, res, next) =>
  req.user?.role === "admin" ? next() : res.status(403).json({ error: "Accès réservé aux administrateurs" });

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

function requestOrigin(req) {
  return `${req.protocol}://${req.get("host")}`;
}

export function csrfGuard(req, res, next) {
  if (SAFE.has(req.method)) return next();
  if ((req.headers.authorization || "").startsWith("Bearer ")) return next();

  if (req.get("X-Requested-With") !== "LearnAndCode")
    return res.status(403).json({ error: "Requête refusée" });

  const origin = req.get("Origin");
  if (origin) {
    const allowed = config.clientOrigins.includes(origin) || origin === requestOrigin(req);
    if (!allowed) return res.status(403).json({ error: "Origine refusée" });
  }
  next();
}
