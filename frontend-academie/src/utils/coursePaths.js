const SERIES = new Set(["a", "abi", "ac", "c", "d", "e", "sh", "ti"]);
const SECOND_CYCLE = /^(2nde|1ere|terminale)-([a-z]+)-(.+)$/;
const FIRST_CYCLE = /^(6e|5e|4e|3e)-(.+)$/;

export function courseHomeHref(slug) {
  const second = String(slug || "").match(SECOND_CYCLE);
  if (second && SERIES.has(second[2])) return `/${second[1]}/${second[2]}/${second[3]}`;
  const first = String(slug || "").match(FIRST_CYCLE);
  if (first) return `/${first[1]}/${first[2]}`;
  return `/${slug}`;
}

export function resumeLessonHref(slug, lessonId) {
  const home = courseHomeHref(slug);
  if (!lessonId) return home;
  return `${home}/lecons/${lessonId}`;
}

export function subjectPath(levelSlug, subjectSlug, seriesSlug) {
  return seriesSlug ? `/${levelSlug}/${seriesSlug}/${subjectSlug}` : `/${levelSlug}/${subjectSlug}`;
}
