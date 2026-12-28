/** Affiche chapitre et durée seulement s'ils sont réellement renseignés. */
export function lessonMeta(lesson) {
  const chapter = typeof lesson?.chapter === "string" ? lesson.chapter.trim() : "";
  const duration = Number(lesson?.durationMinutes);
  const parts = [];
  if (chapter) parts.push(chapter);
  const term = Number(lesson?.term);
  if (Number.isFinite(term) && term > 0) parts.push(`Trimestre ${term}`);
  if (Number.isFinite(duration) && duration > 0) parts.push(`${duration} min`);
  return parts.join(" · ");
}
