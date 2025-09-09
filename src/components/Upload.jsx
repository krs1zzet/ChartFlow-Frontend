import Button from "./Button";
import upload_logo from "../assets/upload_logo.png"
import excelExportService from "../services/excelExportServicel";
import { useCallback, useRef, useState } from "react";
import postExcelService from "../services/postExcelService";
import * as XLSX from "xlsx";



const ACCEPT_EXT = ".xlsx,.xls,.csv";
const MAX_SIZE_MB = 50;

// .env (Vite): VITE_TEMPLATE_WORKBOOK_ID=123
const TEMPLATE_WORKBOOK_ID = import.meta.env.VITE_TEMPLATE_WORKBOOK_ID;

export default function Upload({ ownerId, role = "OWNER", onSuccess, onError }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const openPicker = () => fileInputRef.current?.click();

  const validate = (file) => {
    if (!file) return false;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      onError?.(new Error(`Dosya çok büyük (>${MAX_SIZE_MB} MB)`));
      return false;
    }
    const okExt = ACCEPT_EXT.split(",").some(ext => file.name.toLowerCase().endsWith(ext));
    if (!okExt) {
      onError?.(new Error("Sadece .xlsx / .xls / .csv kabul edilir."));
      return false;
    }
    return true;
  };

  const ingest = useCallback(async (file) => {
    if (!ownerId) {
      onError?.(new Error("ownerId gerekli"));
      return;
    }
    if (!validate(file)) return;

    try {
      setLoading(true);
      const res = await postExcelService.ingestWorkbook(file, ownerId, role,);
      onSuccess?.(res);
    } catch (e) {
      console.error(e);
      onError?.(e);
    } finally {
      setLoading(false);
    }
  }, [ownerId, role, onSuccess, onError]);

  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    ingest(file);
    e.target.value = ""; // aynı dosyayı yeniden seçebilmek için
  };

  const onDragOver  = (e) => { e.preventDefault(); e.stopPropagation(); setDragOver(true);  };
  const onDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setDragOver(true);  };
  const onDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setDragOver(false); };
  const onDrop      = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    ingest(file);
  };

  // Fallback: İstemcide basit bir template üretip indir
  const downloadClientTemplate = () => {
    const wb = XLSX.utils.book_new();
    const headers = [["Name", "Age", "Email"]]; // İstediğin default şema
    const ws = XLSX.utils.aoa_to_sheet(headers);
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    const ab = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    const blob = new Blob([ab], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "template.xlsx"; a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = async () => {
    // 1) Env’den ID geldiyse API’den indir
    if (TEMPLATE_WORKBOOK_ID) {
      try {
        await excelExportService.downloadWorkbookXlsx(TEMPLATE_WORKBOOK_ID);
        return;
      } catch (err) {
        console.warn("Remote template indirilemedi, local fallback:", err);
        // düş ve local fallback’e geç
      }
    }
    // 2) Env yoksa veya backend 404/500: local fallback
    downloadClientTemplate();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openPicker}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openPicker()}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={[
        "flex flex-col justify-between items-center space-y-4 bg-gray-100 w-11/12 mx-auto aspect-[3/1]",
        "border-2 border-dashed rounded-lg p-6 cursor-pointer select-none",
        dragOver ? "border-blue-500 bg-blue-50" : "border-gray-400",
        loading ? "opacity-70 pointer-events-none" : "",
      ].join(" ")}
      aria-label="Dosya yükleme alanı: tıkla veya sürükleyip bırak"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_EXT}
        className="hidden"
        onChange={onInputChange}
      />

      <div className="flex flex-col justify-center items-center space-y-6 mt-10 mb-6">
        <img src={upload_logo} alt="upload_logo" />
        <h2>Drag and drop to upload your file or click to choose file</h2>

        {/* Bu buton, container click'ini tetiklemesin */}
        <Button onClick={(e) => { e.stopPropagation(); handleDownloadTemplate(); }}>
          Download Template
        </Button>
      </div>

      <div className="flex flex-col justify-center items-center space-y-4 pb-6">
        <h3>You can upload .xlsx or .csv files</h3>
      </div>
    </div>
  );
}
