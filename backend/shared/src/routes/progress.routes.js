import { Router } from "express";
import { getMyProgress } from "../controllers/progress.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/me/progress", requireAuth, asyncHandler(getMyProgress));

export default router;
