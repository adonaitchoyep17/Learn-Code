export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const clean = (v, max) => (typeof v === "string" && v.trim() && v.length <= max ? v.trim() : null);
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function getClientIp(req, trustProxy = false) {
  if (trustProxy) {
    const forwarded = req.headers?.["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) {
      return forwarded.split(",")[0].trim();
    }
  }
  return req.socket?.remoteAddress || null;
}

export function intParam(req, res) {
  const n = Number(req.params.id);
  if (!Number.isInteger(n) || n < 1) {
    res.status(400).json({ error: "Identifiant invalide" });
    return null;
  }
  return n;
}

export function requireJson(req, res, next) {
  if (!req.is("application/json")) return res.status(415).json({ error: "Content-Type application/json requis" });
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body))
    return res.status(400).json({ error: "Corps JSON invalide" });
  next();
}

export const dupe = (res, e, msg) => {
  if (e.code === "23505") return res.status(409).json({ error: msg });
  throw e;
};
