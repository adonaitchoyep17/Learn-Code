const GLYPHS = {
  mathematiques: (
    <>
      <path d="M14 50V16h8l10 22 10-22h8v34" />
      <path d="M10 56h44" opacity=".45" />
    </>
  ),
  "physique-chimie": (
    <>
      <path d="M26 10h12M29 10v16L15 50a4 4 0 0 0 3.6 6h26.8A4 4 0 0 0 49 50L35 26V10" />
      <path d="M21 42h22" />
      <circle cx="29" cy="48" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="36" cy="46" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  svt: (
    <>
      <path d="M32 54C32 36 32 26 32 14" />
      <path d="M32 40c-12 0-18-7-18-18 12 0 18 7 18 18Z" />
      <path d="M32 32c12 0 18-7 18-18-12 0-18 7-18 18Z" />
      <path d="M22 56h20" />
    </>
  ),
  informatique: (
    <>
      <rect x="8" y="12" width="48" height="34" rx="6" />
      <path d="M24 54h16M32 46v8" />
      <path d="M26 23l-6 6 6 6M38 23l6 6-6 6" />
    </>
  ),
  francais: (
    <>
      <path d="M12 16c8-3 14-2 20 2 6-4 12-5 20-2v34c-8-3-14-2-20 2-6-4-12-5-20-2V16Z" />
      <path d="M32 18v34" />
      <path d="M19 26h7M19 33h7M38 26h7M38 33h7" opacity=".6" />
    </>
  ),
  anglais: (
    <>
      <path d="M10 14h30a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H24l-9 8v-8h-5a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z" />
      <path d="M46 26h8a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-2v6l-7-6h-9" opacity=".7" />
      <path d="M17 24h20M17 30h13" opacity=".6" />
    </>
  ),
};

const GLYPH_ALIAS = {
  physique: "physique-chimie",
  chimie: "physique-chimie",
  pct: "physique-chimie",
  sciences: "physique-chimie",
  "construction-mecanique": "physique-chimie",
  "mecanique-appliquee": "physique-chimie",
  "technologie-et-fabrication-mecanique": "physique-chimie",
  svteehb: "svt",
  "travail-manuel-production-animale": "svt",
  "travail-manuel-production-vegetale": "svt",
  "informatique-fondamentale": "informatique",
  "informatique-tic": "informatique",
  programmation: "informatique",
  "systeme-d-information": "informatique",
  "reseaux-internet-et-securite-informatique": "informatique",
  "automatismes-et-electrotechnique": "informatique",
  philosophie: "francais",
  histoire: "francais",
  geographie: "francais",
  ecm: "francais",
  "orientation-conseil": "francais",
  "travail-manuel-artisanat": "francais",
};

export default function SubjectGlyph({ slug, className = "subject-glyph" }) {
  const glyph = GLYPHS[GLYPH_ALIAS[slug] || slug] || GLYPHS.anglais;
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyph}
    </svg>
  );
}
