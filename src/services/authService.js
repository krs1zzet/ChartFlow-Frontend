
import api from './api';
import { AUTH_ENDPOINTS } from '../utils/apiEndpoints';

const authService = {
  signIn: (credentials) => {
    console.log('🔐 Sign in attempt for:', credentials.username);
    
    return api.post(AUTH_ENDPOINTS.SIGN_IN, credentials)
      .then(response => {
        console.log('✅ Sign in successful');
        return response;
      })
      .catch(error => {
        console.error('❌ Sign in failed:', error.response?.data?.detail || error.message);
        throw error;
      });
  },

  signUp: (userData) => {
    console.log('📝 Sign up attempt for:', userData.username);
    return api.post(AUTH_ENDPOINTS.SIGN_UP, userData)
      .then(response => {
        console.log('✅ Sign up successful');
        return response;
      })
      .catch(error => {
        console.error('❌ Sign up failed:', error.response?.data?.detail || error.message);
        throw error;
      });
  },

  signOut: () => {
    console.log('🚪 Signing out...');
    return api.post(AUTH_ENDPOINTS.SIGN_OUT)
      .then(response => {
        console.log('✅ Sign out successful');
        return response;
      })
      .catch(error => {
        console.error('❌ Sign out error:', error.response?.data?.detail || error.message);
        throw error;
      });
  },
};

export default authService;