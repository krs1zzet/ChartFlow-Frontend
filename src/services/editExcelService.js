// editExcelService.js
import api from "./api";
import { POST_EXCEL_ENDPOINTS } from "../utils/apiEndpoints";

const editExcelService = {
  ingestWorkbook: async (file, ownerId, workbookId, role = "OWNER") => {
    if (!ownerId) throw new Error("ownerId gerekli");
    if (!workbookId) throw new Error("workbookId gerekli");

    const formData = new FormData();
    formData.append("file", file);                     // @RequestParam("file")
    formData.append("ownerId", String(ownerId));       // @RequestParam("ownerId")
    formData.append("workbookId", String(workbookId)); // @RequestParam("workbookId")
    formData.append("role", String(role));             // @RequestParam("role")

    // DİKKAT: headers VERME!
    const response = await api.post(POST_EXCEL_ENDPOINTS.WORKBOOK_EDIT, formData);
    return response.data;
  },
};

export default editExcelService;
