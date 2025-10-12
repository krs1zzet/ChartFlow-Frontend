
//dev
export const API_BASE_URL = 'http://localhost:8080/api';

//prod
//export const API_BASE_URL = '/api';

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
  // /api/folders/paged?page=0&size=20&sort=updatedAt,desc[&ownerUserId][&parentId]
  GET_FOLDERS_PAGED: ({ page = 0, size = 20, sort = 'updatedAt,desc', ownerUserId, parentId } = {}) => {
    const qs = new URLSearchParams();
    qs.set('page', String(page));
    qs.set('size', String(size));
    qs.set('sort', sort);

    if (ownerUserId !== undefined && ownerUserId !== null && ownerUserId !== '') {
      qs.set('ownerUserId', String(ownerUserId));
    }
    // parentId null/undefined/'' => root (param ekleme)
    if (parentId !== undefined && parentId !== null && parentId !== '') {
      qs.set('parentId', String(parentId));
    }

    return `/folders/paged?${qs.toString()}`;
  },

  GET_FOLDER_BY_ID: (id) => `/folders/${id}`,
  CREATE_FOLDER: '/folders',
  UPDATE_FOLDER: (id) => `/folders/${id}`,
  DELETE_FOLDER: (id) => `/folders/${id}`,
};

export const EXCELSHEETS_ENDPOINTS = {
  GET_ALL_SHEETS: '/excelsheets',
  GET_SHEET_BY_ID: (id) => `/excelsheets/${id}`,
  CREATE_SHEET: '/excelsheets',
  UPDATE_SHEET: (id) => `/excelsheets/${id}`,
  UPDATE_SHEET_NAME: (id) => `/excelsheets/${id}/name`,

  DELETE_SHEET: (id) => `/excelsheets/${id}`,
  GET_ALL_SHEET_BY_USER_ID: (id) => `/excelsheets/user/${id}`,
};

export const EXPORT_ENDPOINTS = {
  // SHEET
  SHEET_XLSX: (detailsId, header = true) =>
    `/export/sheet/${detailsId}.xlsx?header=${header}`,
  SHEET_CSV: (detailsId, header = true) =>
    `/export/sheet/${detailsId}.csv?header=${header}`,

  // WORKBOOK
  WORKBOOK_XLSX: (workbookId, header = true) =>
    `/export/workbook/${workbookId}.xlsx?header=${header}`,
  WORKBOOK_ZIP: (workbookId, header = true) =>
    `/export/workbook/${workbookId}.zip?header=${header}`,
};

export const POST_EXCEL_ENDPOINTS = {
  WORKBOOK: '/ingest/workbook', // POST (multipart/form-data): file, ownerId, role?
  WORKBOOK_EDIT: '/ingest/workbook-edit'
};

export const GANTT_ENDPOINTS = {
  GET_GANTT_DATA_BY_WORKBOOK_ID: (id) => `/gantt/${id}`,
  
}




