// src/services/api.js

import axios from 'axios';
import { API_BASE_URL } from '../utils/apiEndpoints'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Cookie'lerin otomatik gönderilmesi için
});

// Request interceptor - her istekte token'ı ekle
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - hata durumlarını yönet
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ ${error.response?.status || 'ERROR'} ${error.response?.config?.url || 'Unknown URL'}`);
    
    if (error.response?.status === 401) {
      console.log('🚫 Token expired - redirecting to signin');
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

export default api;