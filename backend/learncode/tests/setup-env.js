import "../src/bootstrap-env.js";

process.env.NODE_ENV = "test";
process.env.SERVICE_ID = "learncode";
process.env.JWT_ISSUER = "learncode";
process.env.JWT_AUDIENCE = "learncode-api";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-learncode";
process.env.ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "test-encryption-key-learncode";
process.env.FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
process.env.DB_HOST = process.env.DB_HOST || "127.0.0.1";
process.env.DB_PORT = process.env.DB_PORT || "3306";
process.env.DB_USER = "learncode";
process.env.DB_PASSWORD = process.env.DB_PASSWORD || "change-me";
process.env.DB_NAME = process.env.LEARNCODE_DB_NAME_TEST || process.env.DB_NAME_TEST || "learncode_test";
