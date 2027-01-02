import { Route, Routes } from "react-router";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AcademyLessonPage from "./pages/AcademyLessonPage.jsx";
import AcademyLevelPage from "./pages/AcademyLevelPage.jsx";
import AcademyQuizPage from "./pages/AcademyQuizPage.jsx";
import AcademySubjectPage from "./pages/AcademySubjectPage.jsx";
import AdminChatPage from "./pages/AdminChatPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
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
        <Route
          path="chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/chat"
          element={
            <ProtectedRoute>
              <AdminChatPage />
            </ProtectedRoute>
          }
        />
        <Route path=":levelSlug" element={<AcademyLevelPage />} />
        <Route path=":levelSlug/:subjectSlug" element={<AcademySubjectPage />} />
        <Route path=":levelSlug/:seriesSlug/:subjectSlug" element={<AcademySubjectPage />} />
        <Route path=":levelSlug/:subjectSlug/lecons/:lessonId" element={<AcademyLessonPage />} />
        <Route path=":levelSlug/:seriesSlug/:subjectSlug/lecons/:lessonId" element={<AcademyLessonPage />} />
        <Route
          path=":levelSlug/:subjectSlug/lecons/:lessonId/quiz"
          element={<AcademyQuizPage />}
        />
        <Route
          path=":levelSlug/:seriesSlug/:subjectSlug/lecons/:lessonId/quiz"
          element={<AcademyQuizPage />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
