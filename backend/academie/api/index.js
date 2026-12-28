// Point d'entrée Vercel : l'application Express Académie, sans listen().
import "../src/bootstrap-env.js";
import { createApp } from "../../shared/src/app.js";
import { assertSecurityConfig } from "../../shared/src/config/env.js";

assertSecurityConfig();

const app = createApp();

export default app;
