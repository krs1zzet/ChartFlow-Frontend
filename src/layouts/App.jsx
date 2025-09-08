// src/.../App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout from "./MainLayout";

import SignIn from "../pages/not_protected/auth/SignIn";
import SignUp from "../pages/not_protected/auth/SignUp";
import Hero from "../pages/not_protected/Hero";

import Sheets from "../pages/protected/Sheets";

// Wizard (iskelet)
import ExcelProcessLayout from "../pages/protected/ExcelProcess/layout/ExcelProcessLayout";
import StepUpload from "../pages/protected/ExcelProcess/steps/StepUpload";
import StepDescribe from "../pages/protected/ExcelProcess/steps/StepDescribe";
import StepViz from "../pages/protected/ExcelProcess/steps/StepViz";
import StepPublish from "../pages/protected/ExcelProcess/steps/StepPublish";
import Loader from "../pages/protected/ExcelProcess/components/Loader";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  return isAuthenticated ? children : <Navigate to="/" replace />;
};

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      <MainLayout>
        <Routes>
          {/* Public */}
          <Route path="/signin" element={!isAuthenticated ? <SignIn /> : <Navigate to="/sheets" replace />} />
          <Route path="/signup" element={!isAuthenticated ? <SignUp /> : <Navigate to="/sheets" replace />} />

          {/* Protected */}
          <Route path="/sheets" element={<ProtectedRoute><Sheets /></ProtectedRoute>} />

          {/* Wizard: Parent = Layout (Stepper + Outlet), Child = Loader (fetch noktası) */}
          <Route
            path="/excelprocess/*"
            element={<ProtectedRoute><ExcelProcessLayout /></ProtectedRoute>}
          >
            {/* Create flow */}
            <Route path="new/*" element={<Loader mode="create" />}>
              <Route index element={<Navigate to="upload" replace />} />
              <Route path="upload" element={<StepUpload />} />
              <Route path="describe" element={<StepDescribe />} />
              <Route path="viz" element={<StepViz />} />
              <Route path="publish" element={<StepPublish />} />
            </Route>

            {/* Edit flow */}
            <Route path=":sheetId/*" element={<Loader mode="edit" />}>
              <Route index element={<Navigate to="upload" replace />} />
              <Route path="upload" element={<StepUpload />} />
              <Route path="describe" element={<StepDescribe />} />
              <Route path="viz" element={<StepViz />} />
              <Route path="publish" element={<StepPublish />} />
            </Route>
          </Route>

          {/* Root & catch-all */}
          <Route path="/" element={isAuthenticated ? <Navigate to="/sheets" replace /> : <Hero />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}