import Button from "./Button";
import upload_logo from "../assets/upload_logo.png"
import excelExportService from "../services/excelExportServicel";
import { useCallback, useRef, useState } from "react";
import postExcelService from "../services/postExcelService";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";

const DATE_FMT = "dd.mm.yyyy";

/** 2..1001 arası satırlar için doğrulama uygular */
const RANGE_ROWS = { start: 2, end: 1001 };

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

  // downloadClientTemplate.jsx

// utils/downloadClientTemplate.ts

 // utils/downloadClientTemplate.js

 const downloadClientTemplate = async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Tasks", { views: [{ state: "frozen", ySplit: 1 }] });

  // ---- Kolonlar (key YOK) ----
  ws.columns = [
    { header: "Haftalik Çalışma Saati", width: 28 }, // A
    { header: "Görev Tipi", width: 36 }, // B
    { header: "Görev İsmi", width: 34 }, // C
    { header: "Kök Proje", width: 36 }, // D
    { header: "Proje Başlangıç Tarihi", width: 28 }, // E
    { header: "Bağımlı Olunan Görev", width: 44 }, // F
    { header: "Efor", width: 34 }, // G
  ];
  ws.getRow(1).font = { bold: true };

  // Kolon indeksleri (key yerine numara kullanıyoruz)
  const COL_WEEKLY = 1;
  const COL_TYPE = 2;
  const COL_NAME = 3;
  const COL_PARENT = 4;
  const COL_START = 5;
  const COL_DEPS = 6;
  const COL_EFFORT = 7;

  // Örnek satır (opsiyonel)
  ws.addRow([
    5,                 // haftalık saat (projeler için default 5)
    "project",         // görev tipi
    "Project-Alpha",   // isim
    "",                // parent (yok)
    new Date(),        // başlangıç tarihi (dd.mm.yyyy olarak gösterilecek)
    "",                // bağımlılıklar
    0,                 // efor
  ]);

  // Tarih formatı (E sütunu)
  ws.getColumn(COL_START).numFmt = "dd.mm.yyyy";

  // Data validation: TYPE (B2:B500) — inline list, helper sheet yok
  const TYPE_LIST = ["task", "project", "milestone"].join(",");
  for (let r = 2; r <= 500; r++) {
    ws.getCell(r, COL_TYPE).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [`"${TYPE_LIST}"`],
      showErrorMessage: true,
      errorTitle: "Geçersiz",
      error: `Şunlardan birini seçiniz: task, project, milestone`,
    };
  }

  // Data validation: Haftalık saat (A2:A500) — 1..80 arası tam sayı
  for (let r = 2; r <= 500; r++) {
    ws.getCell(r, COL_WEEKLY).dataValidation = {
      type: "whole",
      operator: "between",
      formulae: [1, 80],
      allowBlank: true,
      showErrorMessage: true,
      errorTitle: "Geçersiz",
      error: "1 ile 80 arasında bir tam sayı giriniz",
    };
  }

  // Data validation: Efor (G2:G500) — 0..100000 arası tam sayı (ihtiyaca göre daralt)
  for (let r = 2; r <= 500; r++) {
    ws.getCell(r, COL_EFFORT).dataValidation = {
      type: "whole",
      operator: "between",
      formulae: [0, 100000],
      allowBlank: true, // task/milestone için zorunluysa UI tarafında kontrol edebilirsin
      showErrorMessage: true,
      errorTitle: "Geçersiz",
      error: "0 ve üzeri bir tam sayı giriniz",
    };
  }

  // İndir
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gantt-template.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};



  const handleDownloadTemplate = async () => {
    // 1) Env’den ID geldiyse API’den indir
    if (TEMPLATE_WORKBOOK_ID) {
      try {
        console.log("downloading template workbook");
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
