import SUBJECT_TABLE from "./mapping-matieres.json" with { type: "json" };

const CLASS_FONDS = {
  "6e": "/fonds/classe-6e.webp",
  "5e": "/fonds/classe-5e.webp",
  "4e": "/fonds/classe-4e.webp",
  "3e": "/fonds/classe-3e.webp",
  "2nde": "/fonds/classe-2nde.webp",
  "1ere": "/fonds/classe-1ere.webp",
  terminale: "/fonds/classe-terminale.webp",
};

const SUBJECT_FONDS = {
  maths: "/fonds/matiere-maths.webp",
  "physique-chimie": "/fonds/matiere-physique-chimie.webp",
  svt: "/fonds/matiere-svt.webp",
  informatique: "/fonds/matiere-informatique.webp",
  francais: "/fonds/matiere-francais.webp",
  anglais: "/fonds/matiere-anglais.webp",
};

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function classFond(levelSlug) {
  return CLASS_FONDS[levelSlug] || null;
}

export function subjectFamily(subjectSlug, title = "") {
  const haystack = `${normalize(subjectSlug)} ${normalize(title)}`;

  if (/(^|[^a-z])(anglais|english)([^a-z]|$)/.test(haystack)) return "anglais";
  if (/(francais|litterature|literature)/.test(haystack)) return "francais";
  if (/(informatique|tic|programmation|algorithmique|reseau|multimedia|systeme-d-information)/.test(haystack)) {
    return "informatique";
  }
  if (/(svteehb|svt|biologie)/.test(haystack)) return "svt";
  if (/(physique|chimie|pct|technologie|mecanique|automatisme|electrotechnique)/.test(haystack)) {
    return "physique-chimie";
  }
  if (/(mathematique|maths|math)/.test(haystack)) return "maths";
  return null;
}

export function subjectFond(subjectSlug, title, levelSlug) {
  if (SUBJECT_TABLE[subjectSlug]) return SUBJECT_TABLE[subjectSlug];
  const family = subjectFamily(subjectSlug, title);
  if (family) return SUBJECT_FONDS[family];
  return classFond(levelSlug);
}

export function mappedSubjectFonds() {
  return SUBJECT_TABLE;
}

export function subjectToneClass(subjectSlug, title) {
  const family = subjectFamily(subjectSlug, title);
  if (family === "maths") return "s-maths";
  if (family === "physique-chimie") return "s-pc";
  if (family === "svt") return "s-svt";
  if (family === "informatique") return "s-info";
  if (family === "francais") return "s-fr";
  if (family === "anglais") return "s-ang";
  return "";
}
