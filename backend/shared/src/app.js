import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiRateLimit } from "./middleware/rateLimit.js";

function restoreRewrittenUrl(req, _res, next) {
  const rewritten = req.url === "/api" || req.url === "/api/" || req.url.startsWith("/api?");
  if (!rewritten) {
    next();
    return;
  }

  const original =
    req.headers["x-invoke-path"] ||
    req.headers["x-forwarded-uri"] ||
    req.headers["x-vercel-original-path"];
  if (typeof original === "string" && original.startsWith("/")) {
    req.url = original;
  }
  next();
}

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  // Un seul hop de confiance : Vercel, ou un reverse-proxy local explicitement activé.
  // L'IP cliente n'est jamais lue depuis un X-Forwarded-For fourni par le navigateur.
  if (env.trustProxy || env.isVercel || process.env.VERCEL) {
    app.set("trust proxy", 1);
  }

  app.use(restoreRewrittenUrl);
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      referrerPolicy: { policy: "no-referrer" },
    }),
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.frontendUrls.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", apiRateLimit);
  app.use("/api", apiRoutes);

  app.use("/api", notFoundHandler);
  app.use(errorHandler);

  return app;
}
