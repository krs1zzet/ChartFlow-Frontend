// ExcelUploadViewer.jsx
import React, { useState, useRef, useLayoutEffect } from "react";
import * as XLSX from "xlsx";
import { HotTable } from "@handsontable/react";
import "handsontable/dist/handsontable.full.css";

const DEFAULT_ROWS = 150;     // başlangıçta en az bu kadar satır
const DEFAULT_COLS = 40;      // başlangıçta en az bu kadar sütun
const DEFAULT_SPARE_ROWS = 30; // her zaman altta 30 boş satır dursun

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

export default function ExcelUploadViewer() {
  const [workbook, setWorkbook] = useState(null);
  const [currentSheet, setCurrentSheet] = useState("");
  const [data, setData] = useState([[""]]);
  const [colCount, setColCount] = useState(DEFAULT_COLS);

  const [colWidths, setColWidths] = useState(new Array(DEFAULT_COLS).fill(100));
  const [rowHeights, setRowHeights] = useState(new Array(DEFAULT_ROWS).fill(24));

  const [defaultColWidth, setDefaultColWidth] = useState(100);
  const [defaultRowHeight, setDefaultRowHeight] = useState(24);

  const [boxRef, { width, height }] = useElementSize();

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

  const parseSheet = (wb, sheetName) => {
    const sheet = wb.Sheets[sheetName];
    let parsed = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: false,
      defval: "",
      blankrows: true,
    });
    const { aoa, cols } = normalizeToAoA(parsed, DEFAULT_COLS);

    // Veri yoksa bile en az 1 satır + DEFAULT_COLS sütun
    const nextData = aoa.length > 0 ? aoa : [new Array(DEFAULT_COLS).fill("")];
    setData(nextData);
    setColCount(Math.max(cols, DEFAULT_COLS));

    // genişlik/yükseklikleri güncelle
    const autoW = autosizeFromData(nextData);
    setColWidths(autoW.length ? autoW : new Array(Math.max(cols, DEFAULT_COLS)).fill(defaultColWidth));
    setRowHeights(new Array(Math.max(DEFAULT_ROWS, nextData.length)).fill(defaultRowHeight));

    setCurrentSheet(sheetName);
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(new Uint8Array(evt.target.result), { type: "array" });
      setWorkbook(wb);
      parseSheet(wb, wb.SheetNames[0]);
    };
    reader.readAsArrayBuffer(file);
  };

  const colHeaders = Array.from({ length: colCount }, (_, i) => toColLabel(i));

  const applyDefaultColWidth = () => {
    const w = Number(defaultColWidth) || 100;
    setColWidths(new Array(colCount).fill(w));
  };
  const applyDefaultRowHeight = () => {
    const h = Number(defaultRowHeight) || 24;
    const rows = Math.max(DEFAULT_ROWS, data.length + DEFAULT_SPARE_ROWS);
    setRowHeights(new Array(rows).fill(h));
  };
  const doAutosizeCols = () => {
    const widths = autosizeFromData(data);
    setColWidths(widths.length ? widths : new Array(colCount).fill(defaultColWidth));
  };
  const resetSizes = () => {
    setColWidths(new Array(colCount).fill(100));
    setRowHeights(new Array(Math.max(DEFAULT_ROWS, data.length + DEFAULT_SPARE_ROWS)).fill(24));
    setDefaultColWidth(100);
    setDefaultRowHeight(24);
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Üst panel */}
      <div style={{ padding: 10, borderBottom: "1px solid #ddd", flexShrink: 0 }}>
        <h3 style={{ margin: 0 }}>Excel Viewer (Handsontable)</h3>
        <div style={{ marginTop: 8, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <input type="file" accept=".xlsx,.xls" onChange={handleUpload} />
          {workbook && (
            <select value={currentSheet} onChange={(e) => parseSheet(workbook, e.target.value)}>
              {workbook.SheetNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          )}

          {/* Boyut kontrolü */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <label>Col width(px):</label>
            <input
              type="number"
              min={40}
              max={800}
              value={defaultColWidth}
              onChange={(e) => setDefaultColWidth(e.target.value)}
              style={{ width: 80 }}
            />
            <button onClick={applyDefaultColWidth}>Uygula</button>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <label>Row height(px):</label>
            <input
              type="number"
              min={16}
              max={200}
              value={defaultRowHeight}
              onChange={(e) => setDefaultRowHeight(e.target.value)}
              style={{ width: 80 }}
            />
            <button onClick={applyDefaultRowHeight}>Uygula</button>
          </div>

          <button onClick={doAutosizeCols}>Autosize Columns</button>
          <button onClick={resetSizes}>Reset Sizes</button>
        </div>
      </div>

      {/* Tablo alanı */}
      <div ref={boxRef} style={{ flex: 1, minHeight: 0 }}>
        <HotTable
          data={data}
          colHeaders={colHeaders}
          rowHeaders={true}
          width={width}
          height={height}
          // Boş satırlar-sütunlar:
          minRows={Math.max(DEFAULT_ROWS, data.length)}  // en az bu kadar toplam satır
          minSpareRows={DEFAULT_SPARE_ROWS}              // altta her zaman 30 boş satır daha
          minCols={DEFAULT_COLS}
          // Kullanıcı elle değiştirebilsin
          manualColumnResize={true}
          manualRowResize={true}
          autoColumnSize={true}
          colWidths={colWidths}
          rowHeights={rowHeights}
          stretchH="all"
          contextMenu={true}
          manualColumnMove={true}
          fillHandle={true}
          licenseKey="non-commercial-and-evaluation"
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
