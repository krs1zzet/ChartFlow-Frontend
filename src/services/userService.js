import api from './api';
import { USER_ENDPOINTS } from '../utils/apiEndpoints';

const userService = {
  getAllUsers: () => {
    return api.get(USER_ENDPOINTS.GET_ALL_USERS);
  },

  getUserById: (id) => {
    return api.get(USER_ENDPOINTS.GET_USER_BY_ID(id));
  },

  createUser: (userData) => {
    console.log('➕ Creating user:', userData.username);
    return api.post(USER_ENDPOINTS.CREATE_USER, userData)
      .then(response => {
        console.log('✅ User created successfully');
        return response;
      });
  },

  updateUser: (id, userData) => {
    console.log('✏️ Updating user:', id);
    return api.put(USER_ENDPOINTS.UPDATE_USER(id), userData)
      .then(response => {
        console.log('✅ User updated successfully');
        return response;
      });
  },

  deleteUser: (id) => {
    console.log('🗑️ Deleting user:', id);
    return api.delete(USER_ENDPOINTS.DELETE_USER(id))
      .then(response => {
        console.log('✅ User deleted successfully');
        return response;
      });
  },

  getCurrentUser: () => {
    return api.get(USER_ENDPOINTS.GET_CURRENT_USER)
      .then(response => {
        console.log('👤 Current user:', response.data?.username);
        return response;
      })
      .catch(error => {
        console.error('❌ Get current user failed');
        throw error;
      });
  },
};

export default userService;
