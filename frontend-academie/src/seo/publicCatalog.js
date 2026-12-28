import catalog from "./curriculum.json" with { type: "json" };

const GRADE_META = {
  "6e": { label: "6e", name: "Sixième", cycle: "college", cycleLabel: "Premier cycle", description: "Entrée au collège : consolider les bases et prendre de bonnes méthodes.", exam: null },
  "5e": { label: "5e", name: "Cinquième", cycle: "college", cycleLabel: "Premier cycle", description: "Approfondir le raisonnement et gagner en autonomie dans chaque matière.", exam: null },
  "4e": { label: "4e", name: "Quatrième", cycle: "college", cycleLabel: "Premier cycle", description: "Préparer le cycle d'orientation avec des chapitres plus exigeants.", exam: null },
  "3e": { label: "3e", name: "Troisième", cycle: "college", cycleLabel: "Premier cycle", description: "Année du BEPC : révisions structurées et entraînement.", exam: "BEPC" },
  "2nde": { label: "2nde", name: "Seconde", cycle: "lycee", cycleLabel: "Second cycle", description: "Entrée au second cycle : choix de la série et programme officiel de la classe.", exam: null },
  "1ere": { label: "1ère", name: "Première", cycle: "lycee", cycleLabel: "Second cycle", description: "Année du Probatoire : programme officiel de la série.", exam: "Probatoire" },
  terminale: { label: "Terminale", name: "Terminale", cycle: "lycee", cycleLabel: "Second cycle", description: "Année du Baccalauréat : programme officiel de la série.", exam: "Baccalauréat" },
};

function gradeRecord(slug) {
  const grade = catalog.grades.find((item) => item.slug === slug);
  if (!grade) return null;
  return { slug, ...GRADE_META[slug], series: grade.series, subjects: grade.subjects };
}

export function publicGrades() {
  return catalog.grades.map((grade) => {
    const subjects = grade.subjects.length
      ? grade.subjects
      : grade.series.flatMap((series) => series.subjects);
    return {
      slug: grade.slug,
      ...GRADE_META[grade.slug],
      subjectCount: grade.subjects.length || grade.series[0]?.subjects.length || 0,
      courseCount: subjects.length,
      lessonCount: subjects.reduce((sum, subject) => sum + subject.lessonCount, 0),
      quizCount: subjects.filter((subject) => subject.contentReady).length,
      seriesCount: grade.series.length,
    };
  });
}

export function publicGradeSeries(gradeSlug) {
  const grade = gradeRecord(gradeSlug);
  if (!grade?.series?.length) return null;
  return {
    grade: { slug: grade.slug, ...GRADE_META[gradeSlug] },
    series: grade.series.map((series) => ({
      slug: series.slug,
      label: series.label,
      name: series.name,
      subjectCount: series.subjects.length,
      contentReady: series.subjects.some((subject) => subject.contentReady),
    })),
  };
}

export function publicGradeSubjects(gradeSlug, seriesSlug = null) {
  const grade = gradeRecord(gradeSlug);
  if (!grade) return null;
  const series = seriesSlug ? grade.series.find((item) => item.slug === seriesSlug) : null;
  const subjects = series ? series.subjects : grade.subjects;
  if (seriesSlug && !series) return null;
  return {
    grade: { slug: grade.slug, ...GRADE_META[gradeSlug] },
    series: series ? { slug: series.slug, label: series.label, name: series.name } : null,
    subjects: subjects.map((subject) => ({
      slug: subject.slug,
      apiSubject: subject.slug,
      title: subject.title,
      description: subject.referenceStructure
        ? `${subject.title} — structure de référence, non officielle. Le découpage suit les épreuves du Baccalauréat E publiées par l'Office du Bac ; les chapitres suivent les annales.`
        : subject.contentReady
          ? `${subject.title} — programme officiel, leçons rédigées.`
          : `${subject.title} — programme officiel. Bientôt disponible.`,
      imageUrl: null,
      courseSlug: seriesSlug ? `${gradeSlug}-${seriesSlug}-${subject.slug}` : `${gradeSlug}-${subject.slug}`,
      lessonCount: subject.lessonCount,
      quizCount: subject.contentReady ? 1 : 0,
      optional: subject.optional,
      referenceStructure: Boolean(subject.referenceStructure),
      contentReady: subject.contentReady,
    })),
    data: undefined,
  };
}

export function publicSubject(gradeSlug, subjectSlug, seriesSlug = null) {
  const pack = publicGradeSubjects(gradeSlug, seriesSlug);
  if (!pack) return null;
  const grade = gradeRecord(gradeSlug);
  const series = seriesSlug ? grade.series.find((item) => item.slug === seriesSlug) : null;
  const source = (series ? series.subjects : grade.subjects).find((item) => item.slug === subjectSlug);
  const subject = pack.subjects.find((item) => item.slug === subjectSlug);
  if (!subject || !source) return null;
  let order = 0;
  const lessons = source.contentReady
    ? source.chapters.flatMap((chapter) =>
        chapter.lessons.map((title) => {
          order += 1;
          return {
            id: order,
            title,
            order,
            completed: false,
            hasQuiz: false,
            chapter: chapter.title,
            term: chapter.term,
          };
        }),
      )
    : [];
  return {
    level: pack.grade,
    series: pack.series,
    subject,
    course: {
      slug: subject.courseSlug,
      title: subject.title,
      description: subject.description,
      imageUrl: null,
      contentReady: source.contentReady,
      referenceStructure: Boolean(source.referenceStructure),
      outline: source.chapters,
      lessons,
      lessonCount: source.lessonCount,
    },
  };
}
