// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Uygulama yüklendiğinde oturum durumunu kontrol et
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        await userService.getCurrentUser();
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuthStatus();
  }, []);

  const signIn = async (credentials) => {
    try {
      const response = await authService.signIn(credentials);
      
      if (response.data?.token) {
        console.log('🍪 Backend set HttpOnly cookie');
      }
      
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      setIsAuthenticated(false);
      return { success: false, message: error.response?.data?.detail || 'Giriş başarısız.' };
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Çıkış yapılırken bir hata oluştu:', error);
      setIsAuthenticated(false);
    }
  };

  const value = {
    isAuthenticated,
    loading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Özel hook: Bileşenlerin bu bağlama kolayca erişmesini sağlar
export const useAuth = () => {
  return useContext(AuthContext);
};