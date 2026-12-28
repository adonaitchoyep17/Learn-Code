import { Router } from "express";
import {
  getDashboard,
  getGrade,
  getGradeSubjects,
  getGrades,
} from "../controllers/academy.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/grades", asyncHandler(getGrades));
router.get("/grades/:grade/subjects", asyncHandler(getGradeSubjects));
router.get("/grades/:grade", asyncHandler(getGrade));
router.get("/me/dashboard", requireAuth, asyncHandler(getDashboard));

export default router;
