import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout from "./MainLayout";
import SignIn from "../pages/not_protected/auth/SignIn";
import SignUp from "../pages/not_protected/auth/SignUp";
import Hero from "../pages/not_protected/Hero";
import MainPage from "../pages/protected/MainPage";
import Dashboard from "../pages/protected/Dashboard";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/" replace />;
};

const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      <MainLayout>
        <Routes>
          {/* Public routes */}
          <Route path="/signin" element={!isAuthenticated ? <SignIn /> : <Navigate to="/home" replace />} />
          <Route path="/signup" element={!isAuthenticated ? <SignUp /> : <Navigate to="/home" replace />} />
          
          {/* Protected routes */}
          <Route path="/home" element={
            <ProtectedRoute>
              <MainPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          {/* Root route - redirects based on auth status */}
          <Route path="/" element={
            isAuthenticated ? <Navigate to="/home" replace /> : <Hero />
          } />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </Router>
  );
};

export default App;