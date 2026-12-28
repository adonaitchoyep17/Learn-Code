import { Router } from "express";
import { getStats } from "../controllers/stats.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/stats", asyncHandler(getStats));

export default router;
