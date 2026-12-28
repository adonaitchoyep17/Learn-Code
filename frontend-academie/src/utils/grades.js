export const GRADE_OPTIONS = [
  { value: "6e", label: "6e", registerLabel: "6e" },
  { value: "5e", label: "5e", registerLabel: "5e" },
  { value: "4e", label: "4e", registerLabel: "4e" },
  { value: "3e", label: "3e", registerLabel: "3e" },
  { value: "2nde", label: "2nde", registerLabel: "2nde" },
  { value: "1ere", label: "1ère", registerLabel: "1ère" },
  { value: "terminale", label: "Terminale", registerLabel: "Tle" },
];

export const GRADE_VALUES = GRADE_OPTIONS.map((option) => option.value);

export const SERIES_GRADES = ["2nde", "1ere", "terminale"];

export const SERIES_OPTIONS = [
  { value: "a", label: "A", name: "Lettres" },
  { value: "abi", label: "ABI", name: "Lettres bilingues" },
  { value: "ac", label: "AC", name: "Art et cinématographie" },
  { value: "c", label: "C", name: "Mathématiques, physique-chimie" },
  { value: "d", label: "D", name: "Mathématiques, SVTEEHB" },
  { value: "e", label: "E", name: "Mathématiques et techniques" },
  { value: "sh", label: "SH", name: "Sciences humaines" },
  { value: "ti", label: "TI", name: "Technologie de l'information" },
];

export function gradeNeedsSeries(grade) {
  return SERIES_GRADES.includes(grade);
}

export function seriesForGrade(grade) {
  return SERIES_OPTIONS.filter((series) => !(grade === "2nde" && series.value === "d"));
}
