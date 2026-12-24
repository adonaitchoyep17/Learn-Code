import { Router } from "express";
import {
  completeLesson,
  getLesson,
  getLessonQuiz,
} from "../controllers/lesson.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/lessons/:id/quiz", asyncHandler(getLessonQuiz));
router.get("/lessons/:id", optionalAuth, asyncHandler(getLesson));
router.post("/lessons/:id/complete", requireAuth, asyncHandler(completeLesson));

export default router;
