import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const CatalogPage = lazy(() => import("./pages/CatalogPage.jsx"));
const CoursePage = lazy(() => import("./pages/CoursePage.jsx"));
const LessonPage = lazy(() => import("./pages/LessonPage.jsx"));
const QuizPage = lazy(() => import("./pages/QuizPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./pages/RegisterPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AcademyPage = lazy(() => import("./pages/AcademyPage.jsx"));
const AcademyLevelPage = lazy(() => import("./pages/AcademyLevelPage.jsx"));
const AcademySubjectPage = lazy(() => import("./pages/AcademySubjectPage.jsx"));
const AcademyLessonPage = lazy(() => import("./pages/AcademyLessonPage.jsx"));
const AcademyQuizPage = lazy(() => import("./pages/AcademyQuizPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

export default function App() {
  return (
    <Suspense fallback={<p className="loading page">Chargement de la page…</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="cours" element={<CatalogPage />} />
          <Route path="cours/:slug" element={<CoursePage />} />
          <Route path="cours/:slug/lecons/:lessonSlug" element={<LessonPage />} />
          <Route path="cours/:slug/quiz/:quizSlug" element={<QuizPage />} />
          <Route path="academie" element={<AcademyPage />} />
          <Route path="academie/:levelSlug" element={<AcademyLevelPage />} />
          <Route path="academie/:levelSlug/:subjectSlug" element={<AcademySubjectPage />} />
          <Route
            path="academie/:levelSlug/:subjectSlug/lecons/:lessonSlug"
            element={<AcademyLessonPage />}
          />
          <Route
            path="academie/:levelSlug/:subjectSlug/quiz/:quizSlug"
            element={<AcademyQuizPage />}
          />
          <Route path="connexion" element={<LoginPage />} />
          <Route path="inscription" element={<RegisterPage />} />
          <Route
            path="tableau-de-bord"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
