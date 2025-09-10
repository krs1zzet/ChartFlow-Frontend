import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import { HotTable } from "@handsontable/react";
import "handsontable/dist/handsontable.full.css";
import { fetchWorkbookXlsx, postEditedWorkbook } from "../services/workBookEditService";



const DEFAULT_ROWS = 150;
const DEFAULT_COLS = 40;
const DEFAULT_SPARE_ROWS = 30;
const EDITOR_HEIGHT_VH = 60; // 60vh = sayfa yüksekliğinin %60'ı

function useElementSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 800, height: 500 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: Math.max(320, Math.floor(rect.width)),
        height: Math.max(240, Math.floor(rect.height)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return [ref, size];
}

const toColLabel = (n) => {
  let s = "", x = n + 1;
  while (x > 0) {
    const mod = (x - 1) % 26;
    s = String.fromCharCode(65 + mod) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
};

// Trailing boş satır/sütunları kırp (POST boyutunu azaltır)
function trimAoA(aoa) {
  if (!Array.isArray(aoa) || aoa.length === 0) return [[]];

  // En alttan boş satırları at
  let lastRow = aoa.length - 1;
  const isEmptyRow = (row) => !row || row.every((cell) => cell == null || cell === "");
  while (lastRow >= 0 && isEmptyRow(aoa[lastRow])) lastRow--;
  if (lastRow < 0) return [[]];
  const trimmedRows = aoa.slice(0, lastRow + 1);

  // En sağdan tamamen boş sütunları at
  let maxCols = 0;
  for (const r of trimmedRows) maxCols = Math.max(maxCols, r.length);
  let lastCol = maxCols - 1;
  const isEmptyCol = (c) => trimmedRows.every((row) => (row?.[c] == null || row[c] === ""));
  while (lastCol >= 0 && isEmptyCol(lastCol)) lastCol--;

  if (lastCol < 0) return [[]];

  return trimmedRows.map((row) => {
    const copy = Array.isArray(row) ? [...row] : [];
    copy.length = Math.min(copy.length, lastCol + 1);
    // eksik hücreleri doldur
    while (copy.length < lastCol + 1) copy.push("");
    return copy;
  });
}

function autosizeFromData(data, minPx = 60, maxPx = 420) {
  if (!Array.isArray(data) || data.length === 0) return [];
  const colCount = Math.max(...data.map((r) => (Array.isArray(r) ? r.length : 0)));
  const widths = new Array(colCount).fill(minPx);
  for (let c = 0; c < colCount; c++) {
    let maxLen = 0;
    for (let r = 0; r < data.length; r++) {
      const v = data[r]?.[c];
      const str = v == null ? "" : String(v);
      const weight = r === 0 ? 1.2 : 1;
      maxLen = Math.max(maxLen, Math.ceil(str.length * weight));
    }
    const px = Math.min(maxPx, Math.max(minPx, maxLen * 7 + 24));
    widths[c] = px;
  }
  return widths;
}

export default function ExcelTableEditor({ workbookId, ownerId, role = "OWNER", filename, onPosted, onError }) {
  const [boxRef, { width, height }] = useElementSize();
  const [hotData, setHotData] = useState([[""]]);
  const [colCount, setColCount] = useState(DEFAULT_COLS);
  const [colWidths, setColWidths] = useState(new Array(DEFAULT_COLS).fill(100));
  const [rowHeights, setRowHeights] = useState(new Array(DEFAULT_ROWS).fill(24));
  const [sheetNames, setSheetNames] = useState([]);
  const [currentSheet, setCurrentSheet] = useState("");
  const [workbook, setWorkbook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);

  // GET workbook xlsx and parse
  useEffect(() => {
    if (!workbookId) return;
    (async () => {
      try {
        setLoading(true);
        const blob = await fetchWorkbookXlsx(workbookId);
        const ab = await blob.arrayBuffer();
        const wb = XLSX.read(ab, { type: "array" });
        setWorkbook(wb);
        setSheetNames(wb.SheetNames);
        const first = wb.SheetNames[0];
        loadSheet(wb, first);
      } catch (e) {
        console.error(e);
        onError?.(e);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workbookId]);

  const normalizeToAoA = (rows, minCols) => {
    let aoa = rows.map((r) => (Array.isArray(r) ? [...r] : Object.values(r)));
    const maxCols = Math.max(minCols, 0, ...aoa.map((r) => r.length));
    aoa = aoa.map((r) => {
      const row = [...r];
      while (row.length < maxCols) row.push("");
      return row;
    });
    return { aoa, cols: maxCols };
  };

  const loadSheet = useCallback((wb, name) => {
    const sheet = wb.Sheets[name];
    let parsed = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: false,
      defval: "",
      blankrows: true,
    });
    const { aoa, cols } = normalizeToAoA(parsed, DEFAULT_COLS);
    const nextData = aoa.length > 0 ? aoa : [new Array(DEFAULT_COLS).fill("")];

    setHotData(nextData);
    setColCount(Math.max(cols, DEFAULT_COLS));
    const autoW = autosizeFromData(nextData);
    setColWidths(autoW.length ? autoW : new Array(Math.max(cols, DEFAULT_COLS)).fill(100));
    setRowHeights(new Array(Math.max(DEFAULT_ROWS, nextData.length)).fill(24));
    setCurrentSheet(name);
  }, []);

  // Aktif sheet'i workbook'a geri yaz (önemli!)
  const saveCurrentIntoWorkbook = useCallback(() => {
    if (!workbook || !currentSheet) return;
    const trimmed = trimAoA(hotData);
    const ws = XLSX.utils.aoa_to_sheet(trimmed);
    workbook.Sheets[currentSheet] = ws;
  }, [workbook, currentSheet, hotData]);

  const colHeaders = Array.from({ length: colCount }, (_, i) => toColLabel(i));

  // “İlerle/Kaydet”: Tüm sheet'leri POST et
  const handlePost = useCallback(async () => {
    try {
      if (!ownerId) throw new Error("ownerId gerekli");

      setPosting(true);

      // 1) Aktif sheet'i workbook'a geri yaz
      saveCurrentIntoWorkbook();

      // 2) Tüm sheet'lerden yeni bir workbook inşa et
      const newWb = XLSX.utils.book_new();
      (sheetNames || []).forEach((name) => {
        const ws = workbook?.Sheets?.[name];
        const safeWs = ws || XLSX.utils.aoa_to_sheet([[]]);
        XLSX.utils.book_append_sheet(newWb, safeWs, name);
      });

      // 3) Yaz ve gönder
      const wbout = XLSX.write(newWb, { type: "array", bookType: "xlsx" });
      const blob = new Blob([wbout], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

      // filename yoksa fallback ve uzantı garantisi
      const base = filename && filename.trim().length > 0 ? filename.trim() : `workbook-${workbookId}.xlsx`;
      const finalName = base.toLowerCase().endsWith(".xlsx") ? base : `${base}.xlsx`;

      const res = await postEditedWorkbook(blob, ownerId, workbookId, role, finalName);
      onPosted?.(res);
    } catch (e) {
      console.error(e);
      onError?.(e);
    } finally {
      setPosting(false);
    }
  }, [ownerId, role, filename, workbookId, onPosted, onError, saveCurrentIntoWorkbook, sheetNames, workbook]);

  return (
    <div className="rounded-2xl border bg-white">
      {/* üst bar */}
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-3">
          <h3 className="font-medium text-slate-700 m-0">Excel Editor</h3>
          {loading && <span className="text-xs text-slate-400">yükleniyor…</span>}
        </div>

        <div className="flex items-center gap-3">
          {sheetNames.length > 0 && (
            <select
              className="border rounded px-2 py-1 text-sm"
              value={currentSheet}
              onChange={(e) => {
                // önce mevcut sheet'i workbook'a yaz
                saveCurrentIntoWorkbook();
                // sonra seçilen sheet'i yükle
                loadSheet(workbook, e.target.value);
              }}
            >
              {sheetNames.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          )}
          <button
            disabled={posting || loading}
            onClick={handlePost}
            className="rounded bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {posting ? "Gönderiliyor…" : "İlerle / Kaydet"}
          </button>
        </div>
      </div>

      {/* tablo alanı */}
      <div ref={boxRef} style={{ minHeight: 420 }}>
        <HotTable
          data={hotData}
          colHeaders={colHeaders}
          rowHeaders={true}
          width={width}
          height={height}
          stretchH="all"
          licenseKey="non-commercial-and-evaluation"
          minRows={Math.max(DEFAULT_ROWS, hotData.length)}
          minSpareRows={DEFAULT_SPARE_ROWS}
          minCols={DEFAULT_COLS}
          manualColumnResize={true}
          manualRowResize={true}
          autoColumnSize={true}
          colWidths={colWidths}
          rowHeights={rowHeights}
          contextMenu={true}
          manualColumnMove={true}
          fillHandle={true}
          afterChange={(changes, source) => {
            if (!changes || source === "loadData") return;
            // istersen burada local state / dirty flag tut
          }}
          afterColumnResize={(newSize, col) => {
            setColWidths((prev) => {
              const next = [...prev];
              next[col] = newSize || prev[col];
              return next;
            });
          }}
          afterRowResize={(newSize, row) => {
            setRowHeights((prev) => {
              const next = [...prev];
              const need = row + 1 - next.length;
              if (need > 0) next.push(...new Array(need).fill(prev[prev.length - 1] || 24));
              next[row] = newSize || prev[row];
              return next;
            });
          }}
        />
      </div>
    </div>
  );
}

