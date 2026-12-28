import { Router } from "express";
import { purgeLoginEvents } from "../controllers/cron.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/internal/cron/purge-login-events", asyncHandler(purgeLoginEvents));

export default router;
