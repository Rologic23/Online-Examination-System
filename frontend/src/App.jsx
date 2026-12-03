
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AvailableExams from "./pages/AvailableExams";
import ExamPage from "./pages/ExamPage";
import Results from "./pages/Results";
import ManageQuestions from "./pages/ManageQuestions";
import ManageExams from "./pages/ManageExams";
import ViewStudents from "./pages/ViewStudents";
import AdminResults from "./pages/AdminResults";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Pages */}
        <Route path="/student-dashboard" element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        } />

        <Route path="/available-exams" element={
          <ProtectedRoute role="student">
            <AvailableExams />
          </ProtectedRoute>
        } />

        <Route path="/exam" element={
          <ProtectedRoute role="student">
            <ExamPage />
          </ProtectedRoute>
        } />

        <Route path="/results" element={
          <ProtectedRoute role="student">
            <Results />
          </ProtectedRoute>
        } />

        {/* Admin Pages */}
        <Route path="/admin-dashboard" element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/manage-questions" element={
          <ProtectedRoute role="admin">
            <ManageQuestions />
          </ProtectedRoute>
        } />

        <Route path="/manage-exams" element={
          <ProtectedRoute role="admin">
            <ManageExams />
          </ProtectedRoute>
        } />

        <Route path="/view-students" element={
          <ProtectedRoute role="admin">
            <ViewStudents />
          </ProtectedRoute>
        } />

        <Route path="/admin-results" element={
          <ProtectedRoute role="admin">
            <AdminResults />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
