// Wrapper Vercel : expose l'application Express du prototype sans appeler listen().
import { createApp } from "../server/src/app.js";

const app = createApp();

export default app;
