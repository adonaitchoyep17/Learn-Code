export function chaptersFromLessons(lessons) {
  const chapters = [];
  const indexByTitle = new Map();
  for (const lesson of lessons) {
    const title = lesson.chapter || "Leçons";
    let chapter = indexByTitle.get(title);
    if (!chapter) {
      chapter = {
        slug: title.toLowerCase().replace(/\s+/g, "-"),
        title,
        lessonIds: [],
      };
      indexByTitle.set(title, chapter);
      chapters.push(chapter);
    }
    chapter.lessonIds.push(lesson.id);
  }
  return chapters;
}