import { findUserById } from "../models/user.model.js";
import {
  getStudentDashboard,
  listGradeStats,
  listSeriesForGrade,
  listSubjectsForGrade,
} from "../models/academy.model.js";
import { findSeriesMeta, gradeRequiresSeries } from "../utils/constants.js";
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
  if (gradeRequiresSeries(grade)) {
    const payload = await listSeriesForGrade(grade);
    res.json({
      grade: payload.grade,
      series: payload.series,
    });
    return;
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
  if (gradeRequiresSeries(grade)) {
    throw errors.validation("Choisis une série pour cette classe.");
  }
  const payload = await listSubjectsForGrade(grade);
  res.json({
    grade: payload.grade,
    data: payload.subjects,
  });
}

export async function getGradeSeries(req, res) {
  const grade = String(req.params.grade || "").trim();
  if (!findGradeMeta(grade)) {
    throw errors.notFound("Classe introuvable.");
  }
  if (!gradeRequiresSeries(grade)) {
    throw errors.notFound("Cette classe n'a pas de série.");
  }
  const payload = await listSeriesForGrade(grade);
  res.json({
    grade: payload.grade,
    data: payload.series,
  });
}

export async function getSeriesSubjects(req, res) {
  const grade = String(req.params.grade || "").trim();
  const series = String(req.params.series || "").trim().toLowerCase();
  if (!findGradeMeta(grade)) {
    throw errors.notFound("Classe introuvable.");
  }
  if (!gradeRequiresSeries(grade) || !findSeriesMeta(series)) {
    throw errors.notFound("Série introuvable.");
  }
  const payload = await listSubjectsForGrade(grade, series);
  if (!payload) {
    throw errors.notFound("Série introuvable.");
  }
  res.json({
    grade: payload.grade,
    series: payload.series,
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
    series: userRow.series ?? null,
  });
  res.json(dashboard);
}
