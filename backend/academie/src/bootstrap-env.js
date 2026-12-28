import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const serviceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

process.env.SERVICE_ROOT = serviceRoot;
dotenv.config({ path: path.join(serviceRoot, ".env") });

process.env.SERVICE_ID = process.env.SERVICE_ID || "academie";
process.env.SEED_DATA_PATH =
  process.env.SEED_DATA_PATH || path.join(serviceRoot, "seed/data.js");
process.env.JWT_ISSUER = process.env.JWT_ISSUER || "academie";
process.env.JWT_AUDIENCE = process.env.JWT_AUDIENCE || "academie-api";
process.env.PORT = process.env.PORT || "4001";
process.env.FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5174";
process.env.DB_USER = process.env.DB_USER || "academie";
if (!process.env.DB_NAME && process.env.NODE_ENV !== "production") {
  process.env.DB_NAME = "learncode_academie";
}
