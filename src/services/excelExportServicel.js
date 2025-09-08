// src/services/excelExportService.js

import api from './api';
import { EXPORT_ENDPOINTS } from '../utils/apiEndpoints';

// -- küçük yardımcılar --
function getFileNameFromContentDisposition(res, fallback) {
  const cd = res.headers?.['content-disposition'] || '';
  const m =
    cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i) ||
    cd.match(/filename="?([^";]+)"?/i);
  return m ? decodeURIComponent(m[1]) : fallback;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const excelExportService = {
  /* ========= RAW (blob döner) ========= */

  getSheetXlsx: (detailsId, header = true) => {
    const url = EXPORT_ENDPOINTS.SHEET_XLSX(detailsId, header);
    return api.get(url, { responseType: 'blob' }); // caller res.data (Blob) alır
  },

  getSheetCsv: (detailsId, header = true) => {
    const url = EXPORT_ENDPOINTS.SHEET_CSV(detailsId, header);
    return api.get(url, { responseType: 'blob' });
  },

  getWorkbookXlsx: (workbookId, header = true) => {
    const url = EXPORT_ENDPOINTS.WORKBOOK_XLSX(workbookId, header);
    return api.get(url, { responseType: 'blob' });
  },

  getWorkbookCsvZip: (workbookId, header = true) => {
    const url = EXPORT_ENDPOINTS.WORKBOOK_ZIP(workbookId, header);
    return api.get(url, { responseType: 'blob' });
  },

  /* ========= Tek satırda indir ========= */

  downloadSheetXlsx: (detailsId, header = true) => {
    console.log('[excelExportService] downloading sheet xlsx:', detailsId);
    return excelExportService.getSheetXlsx(detailsId, header).then((res) => {
      const name = getFileNameFromContentDisposition(res, `sheet-${detailsId}.xlsx`);
      const blob = new Blob([res.data], {
        type:
          res.headers['content-type'] ||
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      triggerBlobDownload(blob, name);
      return res;
    });
  },

  downloadSheetCsv: (detailsId, header = true) => {
    console.log('[excelExportService] downloading sheet csv:', detailsId);
    return excelExportService.getSheetCsv(detailsId, header).then((res) => {
      const name = getFileNameFromContentDisposition(res, `sheet-${detailsId}.csv`);
      const blob = new Blob([res.data], {
        type: res.headers['content-type'] || 'text/csv;charset=UTF-8',
      });
      triggerBlobDownload(blob, name);
      return res;
    });
  },

  downloadWorkbookXlsx: (workbookId, header = true) => {
    console.log('[excelExportService] downloading workbook xlsx:', workbookId);
    return excelExportService.getWorkbookXlsx(workbookId, header).then((res) => {
      const name = getFileNameFromContentDisposition(res, `workbook-${workbookId}.xlsx`);
      const blob = new Blob([res.data], {
        type:
          res.headers['content-type'] ||
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      triggerBlobDownload(blob, name);
      return res;
    });
  },

  downloadWorkbookCsvZip: (workbookId, header = true) => {
    console.log('[excelExportService] downloading workbook csv zip:', workbookId);
    return excelExportService.getWorkbookCsvZip(workbookId, header).then((res) => {
      const name = getFileNameFromContentDisposition(res, `workbook-${workbookId}.zip`);
      const blob = new Blob([res.data], {
        type: res.headers['content-type'] || 'application/zip',
      });
      triggerBlobDownload(blob, name);
      return res;
    });
  },
};

export default excelExportService;
