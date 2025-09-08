import api from "./api";
import { POST_EXCEL_ENDPOINTS } from "../utils/apiEndpoints";


const postExcelService = {
  /**
   * Bir Excel workbook dosyasını yükleyip ingest eder.
   * @param {File|Blob} file - Yüklenecek Excel dosyası (.xlsx veya .csv)
   * @param {number} ownerId - Dosyayı yükleyen kullanıcı ID’si
   * @param {string} [role="OWNER"] - İlişkilendirilecek rol (opsiyonel)
   * @returns {Promise<IngestResultDTO>}
   */
  ingestWorkbook: async (file, ownerId, role = "OWNER") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("ownerId", ownerId);
    formData.append("role", role);

    const response = await api.post(POST_EXCEL_ENDPOINTS.WORKBOOK, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};

export default postExcelService;
