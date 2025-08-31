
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

export const MEDIA_ENDPOINTS = {
  UPLOAD_IMAGE: '/images/upload',
  GET_IMAGE: (imageName) => `/images/${imageName}`,
  GET_MEDIA_BY_ID: (id) => `/images/${id}`,
};

export const FOLDER_ENDPOINTS = {
  GET_FOLDERS_PAGED: ({ page = 0, size = 20, sort = "updatedAt,desc", ownerUserId, parentId }) => {
    const url = new URL(`${API_BASE_URL.replace(/\/$/, "")}/folders/paged`, window.location.origin);
    url.searchParams.set("page", page);
    url.searchParams.set("size", size);
    url.searchParams.set("sort", sort);
    if (ownerUserId !== undefined && ownerUserId !== null && ownerUserId !== '') {
      params.set('ownerUserId', String(ownerUserId));
    }
    if (parentId !== undefined && parentId !== null && parentId !== '') {
      params.set('parentId', String(parentId));
    }
    return `/folders/paged?${params.toString()}`;


  },
  GET_ROOT_FOLDERS_PAGED: ({ page = 0, size = 20, sort = 'updatedAt,desc', ownerUserId } = {}) =>
    FOLDER_ENDPOINTS.GET_FOLDERS_PAGED({ page, size, sort, ownerUserId }),

  GET_FOLDER_BY_ID: (id) => `/folders/${id}`,
  CREATE_FOLDER: '/folders',
  UPDATE_FOLDER: (id) => `/folders/${id}`,
  DELETE_FOLDER: (id) => `/folders/${id}`,
}

