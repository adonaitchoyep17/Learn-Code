import { Router } from "express";
import { login, me, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { authRateLimit } from "../middleware/rateLimit.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/auth/register", authRateLimit, asyncHandler(register));
router.post("/auth/login", authRateLimit, asyncHandler(login));
router.get("/auth/me", requireAuth, asyncHandler(me));

export default router;
