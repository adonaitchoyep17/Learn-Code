import { Router } from "express";
import { submitQuiz } from "../controllers/quiz.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/quizzes/:id/submit", requireAuth, asyncHandler(submitQuiz));

export default router;
