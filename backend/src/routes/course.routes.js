import { Router } from "express";
import { getCourseBySlug, getCourses } from "../controllers/course.controller.js";
import { optionalAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/courses", asyncHandler(getCourses));
router.get("/courses/:slug", optionalAuth, asyncHandler(getCourseBySlug));

export default router;
