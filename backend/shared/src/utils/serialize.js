import { env } from "../config/env.js";
import { isReferenceStructure } from "./constants.js";

export function effectiveRole(row) {
  if (row.role === "admin") return "admin";
  const email = String(row.email || "").trim().toLowerCase();
  if (email && env.adminEmails.includes(email)) return "admin";
  return row.role;
}

export function toIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: effectiveRole(row),
    suspended: Boolean(row.suspended_at),
    grade: row.grade ?? null,
    series: row.series ?? null,
    twoFactorEnabled: Boolean(row.totp_enabled),
    createdAt: toIso(row.created_at),
  };
}

export function toAccountUser(row) {
  return {
    ...toPublicUser(row),
    lastLoginAt: toIso(row.last_login_at),
    passwordChangedAt: toIso(row.password_changed_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function toCourseSummary(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    level: row.level,
    imageUrl: row.image_url,
    lessonCount: Number(row.lesson_count ?? row.lessonCount ?? 0),
    track: row.track,
    grade: row.grade ?? null,
    series: row.series ?? null,
    subject: row.subject ?? null,
    optional: Boolean(row.optional),
    contentReady: row.content_ready === undefined ? true : Boolean(row.content_ready),
    referenceStructure: isReferenceStructure(row.grade, row.series, row.subject),
    language: row.language ?? null,
    durationMinutes: Number(row.duration_minutes ?? 0),
  };
}

export function toCourseDetail(row) {
  let outline = null;
  if (row.outline_json) {
    try {
      outline = JSON.parse(row.outline_json);
    } catch {
      outline = null;
    }
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    level: row.level,
    imageUrl: row.image_url,
    track: row.track,
    grade: row.grade ?? null,
    series: row.series ?? null,
    subject: row.subject ?? null,
    optional: Boolean(row.optional),
    contentReady: row.content_ready === undefined ? true : Boolean(row.content_ready),
    referenceStructure: isReferenceStructure(row.grade, row.series, row.subject),
    outline,
    language: row.language ?? null,
    durationMinutes: Number(row.duration_minutes ?? 0),
  };
}

export function toLessonChapter(value) {
  if (value == null) return null;
  const chapter = String(value).trim();
  return chapter ? chapter : null;
}

export function toLessonListItem(row) {
  return {
    id: row.id,
    title: row.title,
    order: row.order,
    completed: Boolean(row.completed),
    hasQuiz: Boolean(row.has_quiz),
    chapter: toLessonChapter(row.chapter),
    term: row.term == null ? null : Number(row.term),
    durationMinutes: Number(row.duration_minutes ?? 0),
  };
}

export function toSession(row, currentSessionId) {
  return {
    id: row.id,
    ip: row.ip,
    userAgent: row.user_agent,
    createdAt: toIso(row.created_at),
    lastSeenAt: toIso(row.last_seen_at),
    expiresAt: toIso(row.expires_at),
    current: row.id === currentSessionId,
  };
}

export function toLoginEvent(row) {
  return {
    id: row.id,
    success: Boolean(row.success),
    ip: row.ip,
    userAgent: row.user_agent,
    createdAt: toIso(row.created_at),
  };
}
