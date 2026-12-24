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
    role: row.role,
    grade: row.grade ?? null,
    createdAt: toIso(row.created_at),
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
    subject: row.subject ?? null,
    language: row.language ?? null,
    durationMinutes: Number(row.duration_minutes ?? 0),
  };
}

export function toCourseDetail(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    level: row.level,
    imageUrl: row.image_url,
    track: row.track,
    grade: row.grade ?? null,
    subject: row.subject ?? null,
    language: row.language ?? null,
    durationMinutes: Number(row.duration_minutes ?? 0),
  };
}
