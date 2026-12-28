export function courseHomeHref(slug) {
  return `/cours/${slug}`;
}

export function resumeLessonHref(slug, lessonId) {
  if (!lessonId) return courseHomeHref(slug);
  return `/cours/${slug}/lecons/${lessonId}`;
}
