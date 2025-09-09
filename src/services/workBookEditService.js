import { EXPORT_ENDPOINTS } from "../utils/apiEndpoints";
import api from "./api";
import editExcelService from "./editExcelService";
import postExcelService from "./postExcelService";

export async function fetchWorkbookXlsx(workbookId) {
    const url = EXPORT_ENDPOINTS.WORKBOOK_XLSX(workbookId);

    const res = await api.get(url, { responseType: "blob" });
    return res.data; // Blob
  }
  
  export async function postEditedWorkbook(fileBlob, ownerId, workbookId, role = "OWNER", filename ) {
    const file = new File([fileBlob], filename, {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    return editExcelService.ingestWorkbook(file, ownerId, workbookId, role);
  }