import { isIP } from "node:net";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

function headerValue(req, name) {
  const value = req.headers?.[name];
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : "";
}

export function normalizeIp(value) {
  if (typeof value !== "string") return null;
  let ip = value.trim();
  if (!ip) return null;
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }
  const zone = ip.indexOf("%");
  if (zone !== -1) {
    ip = ip.slice(0, zone);
  }
  return isIP(ip) ? ip : null;
}

function firstForwardedIp(header) {
  if (typeof header !== "string" || !header.trim()) return null;
  return normalizeIp(header.split(",")[0]);
}

/**
 * Vérifie le JWS HMAC HS256 envoyé par une réécriture proxy Netlify signée
 * (`x-nf-sign`). Sans secret configuré, la signature n'est jamais acceptée.
 */
function netlifyProxySecret() {
  return process.env.NETLIFY_PROXY_SECRET || env.netlifyProxySecret || "";
}

function netlifySiteUrl() {
  return process.env.NETLIFY_SITE_URL || env.netlifySiteUrl || "";
}

function runningOnVercel() {
  return Boolean(process.env.VERCEL) || env.isVercel;
}

export function verifyNetlifyProxySignature(
  token,
  secret = netlifyProxySecret(),
  expectedSiteUrl = netlifySiteUrl(),
) {
  if (!secret || typeof token !== "string" || !token.trim()) {
    return false;
  }

  try {
    const payload = jwt.verify(token.trim(), secret, { algorithms: ["HS256"] });
    if (!payload || payload.iss !== "netlify") {
      return false;
    }
    if (expectedSiteUrl && payload.site_url && payload.site_url !== expectedSiteUrl) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function platformClientIp(req) {
  if (runningOnVercel()) {
    return (
      normalizeIp(headerValue(req, "x-real-ip")) ||
      firstForwardedIp(headerValue(req, "x-vercel-forwarded-for")) ||
      normalizeIp(req.socket?.remoteAddress) ||
      null
    );
  }

  if (env.trustProxy) {
    return normalizeIp(req.ip) || normalizeIp(req.socket?.remoteAddress) || null;
  }

  return normalizeIp(req.socket?.remoteAddress) || null;
}

/**
 * IP utilisée pour les journaux et la limitation de débit.
 * - Derrière Netlify : uniquement si `x-nf-sign` est valide, alors
 *   `x-nf-client-connection-ip`.
 * - Sinon : IP fournie par la plateforme (Vercel) ou l'adresse socket.
 * Les en-têtes `X-Forwarded-For` et `x-nf-client-connection-ip` envoyés
 * directement par un client ne sont jamais crus tels quels.
 */
export function getTrustedClientIp(req) {
  if (netlifyProxySecret()) {
    const signature = headerValue(req, "x-nf-sign");
    if (verifyNetlifyProxySignature(signature)) {
      const netlifyIp = normalizeIp(headerValue(req, "x-nf-client-connection-ip"));
      if (netlifyIp) return netlifyIp;
    }
  }

  return platformClientIp(req);
}

export function getRequestMeta(req) {
  const userAgent = typeof req.headers["user-agent"] === "string"
    ? req.headers["user-agent"].slice(0, 255)
    : null;
  return { ip: getTrustedClientIp(req), userAgent };
}

export function sessionExpiryDate(expiresIn) {
  const match = /^(\d+)([smhd])$/.exec(expiresIn);
  const now = Date.now();
  if (!match) {
    return new Date(now + 12 * 60 * 60 * 1000);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return new Date(now + amount * multipliers[unit]);
}
