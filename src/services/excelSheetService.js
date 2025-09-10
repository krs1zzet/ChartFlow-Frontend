import api from './api';
import { EXCELSHEETS_ENDPOINTS, USER_ENDPOINTS } from '../utils/apiEndpoints';

const excelSheetsService = {

createSheet: (payload) => {
  // payload: { name, path, ownerUserId, folderId? }
  console.log('Creating sheet:', payload?.name, 'in folder', payload?.folderId ?? '(root)');
  return api.post(EXCELSHEETS_ENDPOINTS.CREATE_SHEET, payload)
    .then(res => {
      console.log('Sheet created successfully');
      return res;
    });
},

// excelSheetsService.js
getExcelSheetById: (id) =>
  api.get(EXCELSHEETS_ENDPOINTS.GET_SHEET_BY_ID(id))
     .then(res => res.data),   // <-- mutlaka data


getAllExcelSheets: () =>{
  return api.get(EXCELSHEETS_ENDPOINTS.GET_ALL_SHEETS);
},
deleteExcelSheetById: (id) => {
  return api.delete(EXCELSHEETS_ENDPOINTS.DELETE_SHEET(id))
  .then(response => {
    console.log('ExcelWorkbook deleted successfuly');
    return response;
  });
},
getAllSheetsByUserId: (userId) =>
  api.get(EXCELSHEETS_ENDPOINTS.GET_ALL_SHEET_BY_USER_ID(userId))
     .then((res) => {
       console.log("[excelSheetsService] raw res.data:", res.data);
       return res.data; // <--- DÖNEN ŞEY BU OLSUN
     }),

     ///update sheet page with this new method 

     updateSheetById: (id, payload) => {
      return api.put(EXCELSHEETS_ENDPOINTS.UPDATE_SHEET(id), payload)
        .then((response) => {
          console.log('Excel workbook updated successfully');
          return response;
        });
    },

    updateSheetNameById: (id, name) => {
      return api.put(
        EXCELSHEETS_ENDPOINTS.UPDATE_SHEET_NAME(id),
        { name }, // JSON body
        { headers: { 'Content-Type': 'application/json' } }
      );
    },
    
    
};







export default excelSheetsService;
