// src/layouts/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SignIn from '../pages/auth/SignIn';
import Dashboard from '../pages/Dashboard';
import SignUp from '../pages/auth/SignUp';
import UserManagement from '../pages/UserManagement';
import TokenDebug from '../pages/TokenDebug';

// Kullanıcının oturum açıp açmadığını kontrol eden özel bileşen
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Yükleniyor...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/signin" replace />;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <UserManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/debug" 
          element={
            <ProtectedRoute>
              <TokenDebug />
            </ProtectedRoute>
          } 
        />
        {/* Ana sayfayı ve diğer yolları dashboard'a yönlendir */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default App;