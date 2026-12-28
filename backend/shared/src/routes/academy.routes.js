import { Router } from "express";
import {
  getDashboard,
  getGrade,
  getGradeSeries,
  getGradeSubjects,
  getGrades,
  getSeriesSubjects,
} from "../controllers/academy.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/grades", asyncHandler(getGrades));
router.get("/grades/:grade/subjects", asyncHandler(getGradeSubjects));
router.get("/grades/:grade/series", asyncHandler(getGradeSeries));
router.get("/grades/:grade/series/:series/subjects", asyncHandler(getSeriesSubjects));
router.get("/grades/:grade", asyncHandler(getGrade));
router.get("/me/dashboard", requireAuth, asyncHandler(getDashboard));

export default router;
