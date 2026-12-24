import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

export const authRateLimit = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  max: env.nodeEnv === "test" ? 1000 : env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        message: "Trop de tentatives. Réessaie dans quelques minutes.",
        code: "VALIDATION_ERROR",
      },
    });
  },
});
