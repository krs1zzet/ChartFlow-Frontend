import upload_logo from "../assets/upload_logo.png";
import postExcelService from "../services/postExcelService";
import { useCallback, useRef, useState } from "react";
import TemplatePicker from "./TemplateSelector";
// İsteğe bağlı: kullanmıyorsan bu importları kaldır
// import Button from "./Button";
// import excelExportService from "../services/excelExportServicel";
// import * as XLSX from "xlsx";
// import ExcelJS from "exceljs";

const DATE_FMT = "dd.mm.yyyy";

/** 2..1001 arası satırlar için doğrulama uygular */
const RANGE_ROWS = { start: 2, end: 1001 };

const ACCEPT_EXT = ".xlsx,.xls,.csv";
const MAX_SIZE_MB = 50;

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
    const okExt = ACCEPT_EXT.split(",").some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );
    if (!okExt) {
      onError?.(new Error("Sadece .xlsx / .xls / .csv kabul edilir."));
      return false;
    }
    return true;
  };

  const ingest = useCallback(
    async (file) => {
      if (!ownerId) {
        onError?.(new Error("ownerId gerekli"));
        return;
      }
      if (!validate(file)) return;

      try {
        setLoading(true);
        const res = await postExcelService.ingestWorkbook(file, ownerId, role);
        onSuccess?.(res);
      } catch (e) {
        console.error(e);
        onError?.(e);
      } finally {
        setLoading(false);
      }
    },
    [ownerId, role, onSuccess, onError]
  );

  const onInputChange = (e) => {
    const input = e.currentTarget; // veya e.target
    const file = input.files?.[0] || null;
    ingest(file);
    // Aynı dosyayı tekrar seçebilmek için input'u sıfırla (opsiyonel ama faydalı)
    input.value = "";
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };
  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };
  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };
  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    ingest(file);
  };

  // Sadece boş alana tıklandığında dosya seçiciyi aç (TemplatePicker alanı hariç)
  const onContainerClick = (e) => {
    const target = e.target;
    if (!target.closest("[data-nopicker]")) {
      openPicker();
    }
  };

  const onContainerKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const target = e.target;
      if (!target.closest("[data-nopicker]")) {
        openPicker();
      }
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onContainerClick}
      onKeyDown={onContainerKeyDown}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={[
        "flex flex-col justify-between items-center space-y-4 bg-gray-100 w-11/12 mx-auto aspect-[5/2]",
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

        {/* Bu selector parent click'ini tetiklemesin */}
        <TemplatePicker stopParentClicks />
      </div>

      <div className="flex flex-col justify-center items-center space-y-4 pb-6">
        <h3>You can upload .xlsx or .csv files</h3>
      </div>
    </div>
  );
}
