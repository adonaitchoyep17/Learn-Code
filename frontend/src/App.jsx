import { Route, Routes } from "react-router";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AcademieRedirectPage from "./pages/AcademieRedirectPage.jsx";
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
        <Route path="academie" element={<AcademieRedirectPage />} />
        <Route path="academie/*" element={<AcademieRedirectPage />} />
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
