import { existsSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { config } from "./config.js";
import { log } from "./logger.js";
import { csrfGuard } from "./auth.js";
import { getClientIp } from "./http.js";
import routes from "./routes.js";

function allowedOrigin(origin, req) {
  if (!origin) return true;
  if (config.clientOrigins.includes(origin)) return true;
  return origin === `${req.protocol}://${req.get("host")}`;
}

function helmetConfig(servingClient) {
  if (!servingClient) return helmet();
  return helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", ...config.clientOrigins],
        fontSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        ...(config.isProd ? {} : { upgradeInsecureRequests: null }),
      },
    },
    crossOriginEmbedderPolicy: false,
  });
}

export function createApp() {
  const app = express();
  const servingClient = config.serveClient && existsSync(path.join(config.clientDist, "index.html"));

  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy ? 1 : false);

  app.use((req, res, next) => {
    req.id = randomUUID();
    res.setHeader("X-Request-Id", req.id);
    const start = Date.now();
    res.on("finish", () => {
      if (!config.logRequests) return;
      log.info("http", {
        id: req.id,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        ms: Date.now() - start,
        ip: getClientIp(req, config.trustProxy),
      });
    });
    next();
  });

  app.use(helmetConfig(servingClient));
  app.use((req, res, next) => {
    cors({
      origin(origin, cb) { cb(null, allowedOrigin(origin, req)); },
      credentials: true,
    })(req, res, next);
  });
  app.use(compression());
  app.use(express.json({ limit: "512kb" }));
  app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 400, standardHeaders: true, legacyHeaders: false }));
  app.use("/api/auth", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === "GET" || req.path === "/logout",
  }));
  app.use("/api", csrfGuard);
  app.use("/api", routes);
  app.use("/api", (_req, res) => res.status(404).json({ error: "Introuvable" }));

  if (servingClient) {
    app.use(express.static(config.clientDist, {
      index: false,
      setHeaders(res, file) {
        if (file.endsWith("index.html")) res.setHeader("Cache-Control", "no-store");
        else res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    }));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(config.clientDist, "index.html"));
    });
  }

  app.use((err, req, res, _next) => {
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "JSON invalide" });
    if (err?.type === "entity.too.large") return res.status(413).json({ error: "Requête trop volumineuse" });
    const status = Number(err.status) || 500;
    if (status >= 500) log.error("unhandled", { id: req.id, error: err.message, stack: config.isProd ? undefined : err.stack });
    res.status(status).json({ error: status >= 500 ? "Erreur serveur" : err.message || "Requête invalide" });
  });

  app.locals.servingClient = servingClient;
  return app;
}
