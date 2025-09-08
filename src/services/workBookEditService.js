import { EXPORT_ENDPOINTS } from "../utils/apiEndpoints";
import api from "./api";
import postExcelService from "./postExcelService";

export async function fetchWorkbookXlsx(workbookId) {
    const url = EXPORT_ENDPOINTS.WORKBOOK_XLSX(workbookId);

    const res = await api.get(url, { responseType: "blob" });
    return res.data; // Blob
  }
  
  export async function postEditedWorkbook(fileBlob, ownerId, role = "OWNER", filename = "edited.xlsx") {
    // Blob'u File'a çevir
    const file = new File([fileBlob], filename, {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    // Var olan ingest endpointini kullan
    return postExcelService.ingestWorkbook(file, ownerId, role);
  }