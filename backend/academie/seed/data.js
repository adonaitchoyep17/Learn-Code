import { buildAcademyCourses } from "./curriculum.js";

export const seedUsers = [
  {
    name: "Amina N.",
    email: "eleve@academie.learncode.cm",
    password: "Academie1!",
    role: "student",
    grade: "terminale",
    series: "c",
  },
  {
    name: "Admin Académie",
    email: "admin@academie.learncode.cm",
    password: "Academie1!",
    role: "admin",
    grade: null,
    series: null,
  },
];

export const seedCourses = buildAcademyCourses();
