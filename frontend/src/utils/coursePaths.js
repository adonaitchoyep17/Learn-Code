const ACADEMY_SLUG = /^(6e|5e|4e|3e|2nde|1ere|terminale)-(.+)$/;

export function courseHomeHref(slug) {
  const match = slug.match(ACADEMY_SLUG);
  if (match) return `/academie/${match[1]}/${match[2]}`;
  return `/cours/${slug}`;
}

export function resumeLessonHref(slug, lessonId) {
  if (!lessonId) return courseHomeHref(slug);
  const match = slug.match(ACADEMY_SLUG);
  if (match) return `/academie/${match[1]}/${match[2]}/lecons/${lessonId}`;
  return `/cours/${slug}/lecons/${lessonId}`;
}