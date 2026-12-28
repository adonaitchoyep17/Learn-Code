import { Router } from "express";
import {
  changePassword,
  deleteAccount,
  deleteSession,
  disableTwoFactor,
  enableTwoFactor,
  getAccount,
  getSessions,
  regenerateRecoveryCodes,
  revokeOthers,
  setupTwoFactor,
  updateAccount,
} from "../controllers/account.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { sensitiveRateLimit } from "../middleware/rateLimit.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/me/account", requireAuth, asyncHandler(getAccount));
router.patch("/me/account", requireAuth, asyncHandler(updateAccount));
router.delete("/me/account", requireAuth, sensitiveRateLimit, asyncHandler(deleteAccount));
router.post("/me/password", requireAuth, sensitiveRateLimit, asyncHandler(changePassword));
router.get("/me/sessions", requireAuth, asyncHandler(getSessions));
router.delete("/me/sessions/:id", requireAuth, asyncHandler(deleteSession));
router.post("/me/sessions/revoke-others", requireAuth, asyncHandler(revokeOthers));
router.post("/me/2fa/setup", requireAuth, sensitiveRateLimit, asyncHandler(setupTwoFactor));
router.post("/me/2fa/enable", requireAuth, sensitiveRateLimit, asyncHandler(enableTwoFactor));
router.post("/me/2fa/disable", requireAuth, sensitiveRateLimit, asyncHandler(disableTwoFactor));
router.post(
  "/me/2fa/recovery-codes",
  requireAuth,
  sensitiveRateLimit,
  asyncHandler(regenerateRecoveryCodes),
);

export default router;
