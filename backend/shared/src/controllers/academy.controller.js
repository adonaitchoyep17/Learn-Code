import { findUserById } from "../models/user.model.js";
import { getStudentDashboard, listGradeStats, listSubjectsForGrade } from "../models/academy.model.js";
import { findGradeMeta } from "../utils/constants.js";
import { errors } from "../utils/errors.js";

export async function getGrades(_req, res) {
  const data = await listGradeStats();
  res.json({ data });
}

export async function getGrade(req, res) {
  const grade = String(req.params.grade || "").trim();
  if (!findGradeMeta(grade)) {
    throw errors.notFound("Classe introuvable.");
  }
  const payload = await listSubjectsForGrade(grade);
  res.json({
    grade: payload.grade,
    subjects: payload.subjects,
  });
}

export async function getGradeSubjects(req, res) {
  const grade = String(req.params.grade || "").trim();
  if (!findGradeMeta(grade)) {
    throw errors.notFound("Classe introuvable.");
  }
  const payload = await listSubjectsForGrade(grade);
  res.json({
    grade: payload.grade,
    data: payload.subjects,
  });
}

export async function getDashboard(req, res) {
  const userRow = await findUserById(req.user.id);
  if (!userRow) throw errors.notFound("Compte introuvable.");
  const dashboard = await getStudentDashboard({
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    role: userRow.role,
    grade: userRow.grade,
  });
  res.json(dashboard);
}
