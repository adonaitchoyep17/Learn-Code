import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

function jsonLimitHandler(_req, res) {
  res.status(429).json({
    error: {
      message: "Trop de tentatives. Réessaie dans quelques minutes.",
      code: "VALIDATION_ERROR",
    },
  });
}

export const authRateLimit = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  max: env.nodeEnv === "test" ? 1000 : env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitHandler,
});

export const sensitiveRateLimit = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  max: env.nodeEnv === "test" ? 1000 : Math.max(10, Math.floor(env.authRateLimitMax / 2)),
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitHandler,
});

export const apiRateLimit = rateLimit({
  windowMs: env.apiRateLimitWindowMs,
  max: env.nodeEnv === "test" ? 5000 : env.apiRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitHandler,
});
