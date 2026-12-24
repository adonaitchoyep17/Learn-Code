import { Router } from "express";
import { login, logout, me, register, verifyTwoFactor } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { authRateLimit, sensitiveRateLimit } from "../middleware/rateLimit.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/auth/register", authRateLimit, asyncHandler(register));
router.post("/auth/login", authRateLimit, asyncHandler(login));
router.post("/auth/2fa/verify", sensitiveRateLimit, asyncHandler(verifyTwoFactor));
router.get("/auth/me", requireAuth, asyncHandler(me));
router.post("/auth/logout", requireAuth, asyncHandler(logout));

export default router;
