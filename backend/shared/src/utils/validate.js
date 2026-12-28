import { errors } from "./errors.js";
import { GRADES, LEVELS, SERIES, TRACKS, gradeRequiresSeries } from "./constants.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireString(value, field, { min = 1, max = 255 } = {}) {
  if (typeof value !== "string") {
    throw errors.validation(`Le champ ${field} est obligatoire.`);
  }
  const trimmed = value.trim();
  if (trimmed.length < min) {
    throw errors.validation(`Le champ ${field} est trop court.`);
  }
  if (trimmed.length > max) {
    throw errors.validation(`Le champ ${field} est trop long.`);
  }
  return trimmed;
}

export function parseEmail(value) {
  const email = requireString(value, "email", { min: 5, max: 255 }).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    throw errors.validation("L'adresse e-mail est invalide.");
  }
  return email;
}

export function parseLoginPassword(value) {
  if (typeof value !== "string" || value.length < 1) {
    throw errors.validation("Le mot de passe est obligatoire.");
  }
  if (value.length > 72) {
    throw errors.validation("Le mot de passe est trop long.");
  }
  return value;
}

export function parsePassword(value) {
  const password = parseLoginPassword(value);
  if (password.length < 8) {
    throw errors.validation("Le mot de passe doit contenir au moins 8 caractères.");
  }
  if (!/[A-Za-zÀ-ÿ]/.test(password) || !/\d/.test(password)) {
    throw errors.validation("Le mot de passe doit contenir au moins une lettre et un chiffre.");
  }
  return password;
}

export function parseTotpCode(value) {
  const code = requireString(value, "code", { min: 6, max: 16 }).replace(/\s+/g, "");
  return code;
}

export function parseOptionalGrade(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string" || !GRADES.includes(value)) {
    throw errors.validation("Le niveau scolaire (grade) est invalide.");
  }
  return value;
}

export function parseRequiredGrade(value) {
  const grade = parseOptionalGrade(value);
  if (!grade) {
    throw errors.validation("La classe est obligatoire.");
  }
  return grade;
}

export function parseSeriesForGrade(grade, value, { required = false } = {}) {
  if (!gradeRequiresSeries(grade)) {
    if (value !== undefined && value !== null && value !== "") {
      throw errors.validation("La série ne s'applique qu'à la 2nde, la 1re et la Terminale.");
    }
    return null;
  }
  if (value === undefined || value === null || value === "") {
    if (required) throw errors.validation("La série est obligatoire pour cette classe.");
    return null;
  }
  const slug = String(value).trim().toLowerCase();
  if (!SERIES.includes(slug)) {
    throw errors.validation("La série est invalide.");
  }
  if (grade === "2nde" && slug === "d") {
    throw errors.validation("La série D commence en 1re.");
  }
  return slug;
}

export function parsePositiveInt(value, fallback, { min = 1, max = 100 } = {}) {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw errors.validation("Un paramètre numérique est invalide.");
  }
  return parsed;
}

export function parseId(value, label = "identifiant") {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw errors.validation(`L'${label} est invalide.`);
  }
  return parsed;
}

export function parseOptionalEnum(value, allowed, field) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw errors.validation(`Le filtre ${field} est invalide.`);
  }
  return value;
}

export function parseCourseFilters(query) {
  const page = parsePositiveInt(query.page, 1, { min: 1, max: 10000 });
  const limit = parsePositiveInt(query.limit, 12, { min: 1, max: 50 });
  const level = parseOptionalEnum(query.level, LEVELS, "level");
  const track = parseOptionalEnum(query.track, TRACKS, "track");
  const grade = parseOptionalEnum(query.grade, GRADES, "grade");
  let subject = null;
  if (query.subject !== undefined && query.subject !== null && query.subject !== "") {
    if (typeof query.subject !== "string" || !/^[a-z0-9-]{1,80}$/.test(query.subject)) {
      throw errors.validation("Le filtre subject est invalide.");
    }
    subject = query.subject === "maths" ? "mathematiques" : query.subject;
  }
  let search = null;
  if (query.search !== undefined && query.search !== null && query.search !== "") {
    if (typeof query.search !== "string") {
      throw errors.validation("Le filtre search est invalide.");
    }
    search = query.search.trim().slice(0, 120);
    if (!search) search = null;
  }
  return { page, limit, level, track, grade, subject, search };
}

export function escapeLike(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}
