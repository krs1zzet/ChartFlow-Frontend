
export const API_BASE_URL = 'http://localhost:8080/api';

export const AUTH_ENDPOINTS = {
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
  SIGN_OUT: '/auth/signout',
};

export const PRODUCT_ENDPOINTS = {
  GET_ALL_PRODUCTS: '/products',
  GET_PRODUCT_BY_ID: (id) => `/products/${id}`, 
  CREATE_PRODUCT: '/products',
};

export const USER_ENDPOINTS = {
  GET_ALL_USERS: '/user',
  GET_USER_BY_ID: (id) => `/user/${id}`,
  CREATE_USER: '/user',
  UPDATE_USER: (id) => `/user/${id}`,
  DELETE_USER: (id) => `/user/${id}`,
  GET_CURRENT_USER: '/user/me',
};

