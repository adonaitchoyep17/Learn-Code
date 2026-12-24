import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AcademyLessonPage from "./pages/AcademyLessonPage.jsx";
import AcademyLevelPage from "./pages/AcademyLevelPage.jsx";
import AcademyPage from "./pages/AcademyPage.jsx";
import AcademyRegisterPage from "./pages/AcademyRegisterPage.jsx";
import AcademyQuizPage from "./pages/AcademyQuizPage.jsx";
import AcademySubjectPage from "./pages/AcademySubjectPage.jsx";
import CatalogPage from "./pages/CatalogPage.jsx";
import CoursePage from "./pages/CoursePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LessonPage from "./pages/LessonPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import QuizPage from "./pages/QuizPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="cours" element={<CatalogPage />} />
        <Route path="cours/:slug" element={<CoursePage />} />
        <Route path="cours/:slug/lecons/:lessonId" element={<LessonPage />} />
        <Route path="cours/:slug/lecons/:lessonId/quiz" element={<QuizPage />} />
        <Route path="academie" element={<AcademyPage />} />
        <Route path="academie/inscription" element={<AcademyRegisterPage />} />
        <Route path="academie/:levelSlug" element={<AcademyLevelPage />} />
        <Route path="academie/:levelSlug/:subjectSlug" element={<AcademySubjectPage />} />
        <Route
          path="academie/:levelSlug/:subjectSlug/lecons/:lessonId"
          element={<AcademyLessonPage />}
        />
        <Route
          path="academie/:levelSlug/:subjectSlug/lecons/:lessonId/quiz"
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
  );
}