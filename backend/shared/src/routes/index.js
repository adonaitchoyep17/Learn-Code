import { Router } from "express";
import { env } from "../config/env.js";
import healthRoutes from "./health.routes.js";
import cronRoutes from "./cron.routes.js";
import authRoutes from "./auth.routes.js";
import accountRoutes from "./account.routes.js";
import courseRoutes from "./course.routes.js";
import lessonRoutes from "./lesson.routes.js";
import quizRoutes from "./quiz.routes.js";
import progressRoutes from "./progress.routes.js";
import statsRoutes from "./stats.routes.js";
import adminRoutes from "./admin.routes.js";
import academyRoutes from "./academy.routes.js";
import chatRoutes from "./chat.routes.js";

const router = Router();

router.use(healthRoutes);
router.use(cronRoutes);
router.use(authRoutes);
router.use(accountRoutes);
router.use(courseRoutes);
router.use(lessonRoutes);
router.use(quizRoutes);
router.use(progressRoutes);
router.use(statsRoutes);
router.use(adminRoutes);
if (env.serviceId === "academie") {
  router.use(academyRoutes);
  router.use(chatRoutes);
}

export default router;
