// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null); // <-- EKLENDİ

  async function fetchMe() {
    try {
      const res = await userService.getCurrentUser();
      const raw = res.data;

      // id alanını normalize et (id | userId | uid olabilir)
      const normalized = { ...raw, id: raw?.id ?? raw?.userId ?? raw?.uid ?? null };

      console.log('AuthContext fetchMe normalized user:', normalized);
      setUser(normalized);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('AuthContext fetchMe error:', error?.response?.status, error?.message);
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    }
  }

  // Uygulama yüklendiğinde oturum durumunu kontrol et
  useEffect(() => {
    (async () => {
      try {
        await fetchMe();
      } catch (_) {
        // sessizlik
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = async (credentials) => {
    try {
      const response = await authService.signIn(credentials);
      // giriş başarılı -> me çek
      await fetchMe();
      return { success: true };
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      return { success: false, message: error.response?.data?.detail || 'Giriş başarısız.' };
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
    } catch (error) {
      console.error('Çıkış yapılırken bir hata oluştu:', error);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  const value = {
    isAuthenticated,
    loading,
    user,            // <-- DIŞARI VER
    refreshUser: fetchMe, // opsiyonel dışarı aç
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
