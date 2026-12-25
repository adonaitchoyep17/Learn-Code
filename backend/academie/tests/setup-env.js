import "../src/bootstrap-env.js";

process.env.NODE_ENV = "test";
process.env.SERVICE_ID = "academie";
process.env.JWT_ISSUER = "academie";
process.env.JWT_AUDIENCE = "academie-api";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-academie";
process.env.ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "test-encryption-key-academie";
process.env.FRONTEND_URL = process.env.ACADEMIE_FRONTEND_URL || "http://localhost:5174";
process.env.DB_HOST = process.env.DB_HOST || "127.0.0.1";
process.env.DB_PORT = process.env.DB_PORT || "3306";
process.env.DB_USER = "academie";
process.env.DB_PASSWORD = process.env.ACADEMIE_DB_PASSWORD || process.env.DB_PASSWORD || "change-me";
process.env.DB_NAME = process.env.ACADEMIE_DB_NAME_TEST || "learncode_academie_test";
