import { Router } from "express";
import { getAdminPing } from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/admin/ping", requireAuth, requireRole("admin"), asyncHandler(getAdminPing));

export default router;
