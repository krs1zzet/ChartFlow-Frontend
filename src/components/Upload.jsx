import upload_logo from "../assets/upload_logo.png";
import postExcelService from "../services/postExcelService";
import { useCallback, useRef, useState } from "react";
import TemplatePicker from "./TemplateSelector";

const ACCEPT_EXT = ".xlsx,.xls,.csv";
const MAX_SIZE_MB = 50;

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

  // ---- isim parçalama & yeniden adlandırma yardımcıları
  const splitName = (name) => {
    const lastDot = name.lastIndexOf(".");
    if (lastDot <= 0) return { base: name, ext: "" };
    return { base: name.slice(0, lastDot), ext: name.slice(lastDot) };
  };

  const renamedFile = (file, nextName) =>
    new File([file], nextName, { type: file.type, lastModified: file.lastModified });

  const nextNameOf = (originalName, attemptIndex /* 0 => (2), 1 => (3), ... */) => {
    const { base, ext } = splitName(originalName);
    const n = attemptIndex + 2;
    return `${base} (${n})${ext}`;
  };

  // ---- 409 yakalayınca otomatik yeniden adlandırma + retry
  const ingestWithAutoRename = async (file, maxTries = 10) => {
    let currentFile = file;
    let lastError = null;

    for (let i = 0; i < maxTries; i++) {
      try {
        const res = await postExcelService.ingestWorkbook(currentFile, ownerId, role);
        return res; // başarı
      } catch (e) {
        const status = e?.response?.status || e?.status;
        if (status === 409) {
          // aynı isim çakışması → bir sonraki isme geç
          const newName = nextNameOf(file.name, i);
          currentFile = renamedFile(file, newName);
          continue;
        }
        lastError = e;
        break; // 409 dışındaki hatalarda kır
      }
    }
    // 409 için denemeler bitti veya farklı hata
    throw lastError || new Error("Yükleme başarısız oldu.");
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
        const res = await ingestWithAutoRename(file);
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
    const input = e.currentTarget;
    const file = input.files?.[0] || null;
    ingest(file);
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

  // Picker’ı yalnızca TemplatePicker dışında tıklayınca aç
  const onContainerClick = (e) => {
    const target = e.target;
    if (!target.closest?.("[data-nopicker]")) {
      openPicker();
    }
  };
  const onContainerKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const target = e.target;
      if (!target.closest?.("[data-nopicker]")) {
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

        {/* Bu bileşen içinde bir kapsayıcıya data-nopicker eklediğinden emin ol */}
        <div data-nopicker>
          <TemplatePicker stopParentClicks />
        </div>
      </div>

      <div className="flex flex-col justify-center items-center space-y-4 pb-6">
        <h3>You can upload .xlsx or .csv files</h3>
      </div>
    </div>
  );
}
