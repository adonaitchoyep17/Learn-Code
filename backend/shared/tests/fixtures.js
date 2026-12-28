const LEARNCODE = {
  serviceId: "learncode",
  studentEmail: "eleve@learncode.cm",
  adminEmail: "admin@learncode.cm",
  adminName: "Admin Learn & Code",
  password: "LearnCode1!",
  emailDomain: "learncode.cm",
  registerGrade: "4e",
  courseSlug: "html-css-debuter",
  secondCourseSlug: "python-premiers-pas",
  quizCourseSlug: "python-premiers-pas",
  forbiddenSlug: "maths-3e-nombres-calculs",
  minCourses: 2,
  minGrades: 0,
  expectedTrack: "programmation",
  expectedLanguage: "python",
};

const ACADEMIE = {
  serviceId: "academie",
  studentEmail: "eleve@academie.learncode.cm",
  adminEmail: "admin@academie.learncode.cm",
  adminName: "Admin Académie",
  password: "Academie1!",
  emailDomain: "academie.learncode.cm",
  registerGrade: "4e",
  courseSlug: "3e-mathematiques",
  secondCourseSlug: "6e-francais",
  quizCourseSlug: "3e-mathematiques",
  forbiddenSlug: "html-css-debuter",
  minCourses: 42,
  minGrades: 7,
  expectedTrack: "academie",
  expectedLanguage: null,
};

export const fixtures = process.env.SERVICE_ID === "academie" ? ACADEMIE : LEARNCODE;
