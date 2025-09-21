// src/pages/.../StepPublish.jsx
import { useParams } from "react-router";
import { useRef, useState, useEffect } from "react";
import FooterNav from "../components/FooterNav";
import GanttDemo from "../../../../components/gantt/rsagiev/GanttChart";
import { ViewMode } from "@rsagiev/gantt-task-react-19";
import html2canvas from "html2canvas";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
// src/pages/.../StepPublish.jsx


// ⬇️ kendi servis ve yardımcılarını import et
import excelExportService from "../../../../services/excelExportServicel";
// import { triggerBlobDownload } from "../../../../utils/downloads"; // gerekmez

export default function StepPublish() {
  const { sheetId } = useParams();
  const WORKBOOK_ID = sheetId;

  const captureRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mountHidden, setMountHidden] = useState(false);
  const [tasks, setTasks] = useState([]); // GanttDemo -> onTasks ile güncellenir

  useEffect(() => setMountHidden(true), []);

  // ======================= PNG EXPORT =======================
  const waitFonts = async () => {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {}
    }
  };

  const handleExportPng = async () => {
    if (!captureRef.current) return;
    try {
      setBusy(true);
      await waitFonts();

      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
        foreignObjectRendering: true,
        onclone: (doc) => {
          const node = doc.getElementById("gantt-export-root");
          if (node) {
            node.style.opacity = "1";
            node.style.visibility = "visible";
            node.style.position = "static";
            node.style.transform = "none";
            node.style.background = "#ffffff";
          }
          const wrappers = doc.querySelectorAll(".gantt-container, .wx-gantt, [data-gantt]");
          wrappers.forEach((el) => (el.style.overflow = "visible"));
        },
      });

      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.download = `gantt-${WORKBOOK_ID || "export"}.png`;
      a.href = dataUrl;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  // =================== EXCEL ORTAK YARDIMCILAR ===================
  const isBetweenDay = (date, start, end) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
    return d >= s && d <= e;
  };

  function writeGanttDayGridToWorksheet(ws, allTasks) {
    if (!allTasks || allTasks.length === 0) return;
  
    // tarih aralığı
    const minStart = new Date(
      Math.min(...allTasks.map((t) => t.start?.getTime?.() ?? Infinity))
    );
    const maxEnd = new Date(
      Math.max(...allTasks.map((t) => t.end?.getTime?.() ?? -Infinity))
    );
    if (!isFinite(minStart.getTime()) || !isFinite(maxEnd.getTime())) return;
  
    // gün listesi
    const days = [];
    const c = new Date(minStart.getFullYear(), minStart.getMonth(), minStart.getDate());
    const last = new Date(maxEnd.getFullYear(), maxEnd.getMonth(), maxEnd.getDate());
    while (c <= last) {
      days.push(new Date(c));
      c.setDate(c.getDate() + 1);
    }
  
    const header = ["id","name","type","start","end","progress","project","dependencies"];
    const dateHeaders = days.map(d => d.toISOString().slice(0,10));
    ws.addRow([...header, ...dateHeaders]);
    ws.getRow(1).font = { bold: true };
    ws.columns = [
      { width: 16 },{ width: 28 },{ width: 12 },{ width: 14 },
      { width: 14 },{ width: 10 },{ width: 16 },{ width: 18 },
      ...dateHeaders.map(() => ({ width: 4 }))
    ];
  
    const writeTaskRow = (t) => {
      const row = [
        t.id, t.name, t.type,
        t.start ? t.start.toISOString().slice(0,10) : "",
        t.end   ? t.end.toISOString().slice(0,10)   : "",
        t.progress ?? "", t.project ?? "",
        Array.isArray(t.dependencies) ? t.dependencies.join(",") : (t.dependencies ?? ""),
      ];
      const dayCells = days.map(d => (t.start && t.end && isBetweenDay(d, t.start, t.end)) ? "■" : "");
      const added = ws.addRow([...row, ...dayCells]);
  
      const fillColor = t.type === "project" ? "00BA94" :
                        t.type === "milestone" ? "EE7755" : "3983EB";
  
      const startIdx = header.length + 1;
      dayCells.forEach((val, i) => {
        if (val) {
          const cell = added.getCell(startIdx + i);
          cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${fillColor}` } };
          cell.alignment = { horizontal: "center", vertical: "middle" };
          cell.font = { color: { argb: "FFFFFFFF" }, bold: true };
          cell.value = "";
        }
      });
  
      // ⬇️ Her gerçek satırdan sonra boş satır
      ws.addRow([" "]);
      ws.lastRow.height = 6;
    };
  
    const projects = allTasks.filter(t => t.type === "project");
    const others   = allTasks.filter(t => t.type !== "project");
  
    projects.forEach((p, idx) => {
      writeTaskRow(p);
      const children = others.filter(o => o.project === p.id);
      children.forEach(writeTaskRow);
    });
  
    const unattached = others.filter(o => !projects.some(p => p.id === o.project));
    if (unattached.length) {
      unattached.forEach(writeTaskRow);
    }
  
    ws.views = [{ state: "frozen", ySplit: 1, xSplit: 8 }];
  }
  

  // ========= EXCEL: SADECE YENİ WORKBOOK (grid) İNDİR =========
  const handleExportExcelGridOnly = async () => {
    if (!tasks || tasks.length === 0) return;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Gantt Grid (Day)");
    writeGanttDayGridToWorksheet(ws, tasks);

    const buf = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `gantt-grid-day-${WORKBOOK_ID || "export"}.xlsx`
    );
  };

  // === EXCEL: MEVCUT WORKBOOK'A YENİ SHEET EKLE VE İNDİR (servis ile) ===
  const handleExportExcelAppendSheet = async () => {
    if (!tasks || tasks.length === 0) return;
    try {
      setBusy(true);
  
      // 1) Mevcut .xlsx’i servis ile blob olarak çek
      const res = await excelExportService.getWorkbookXlsx(WORKBOOK_ID, true);
      const originalName =
        (typeof getFileNameFromContentDisposition === "function"
          ? getFileNameFromContentDisposition(res, `workbook-${WORKBOOK_ID}.xlsx`)
          : `workbook-${WORKBOOK_ID}.xlsx`);
  
      const blob = new Blob([res.data], {
        type:
          res.headers?.["content-type"] ||
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const arrayBuf = await blob.arrayBuffer();
  
      // 2) ExcelJS ile yükle
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(arrayBuf);
  
      // 🔧 PATCH: Tema referanslarını temizle + hesaplamayı aç (uyarıyı azaltır)
      const anyWb = wb; // JS'te tip yok; model alanına böyle eriş
      const model = anyWb.model || anyWb._model;
      if (model) {
        delete model.themes; // workbook seviyesindeki tema koleksiyonu
        if (model.workbookPr) {
          delete model.workbookPr.defaultThemeVersion; // tema sürümü referansı
        }
      }
      wb.calcProperties.fullCalcOnLoad = true;
  
      // 3) Sheet adı: çakışırsa benzersizleştir
      const baseName = "Gantt Grid (Day)";
      let name = baseName;
      let suffix = 1;
      while (wb.getWorksheet(name)) {
        suffix += 1;
        name = `${baseName} ${suffix}`;
      }
      const ws = wb.addWorksheet(name);
  
      // 4) Grid’i yaz (boş satırlar için ws.addRow([" "]) kullandığından emin ol)
      writeGanttDayGridToWorksheet(ws, tasks);
  
      // 5) Tek dosya olarak indir — sharedStrings+styles ile yaz
      const outName = originalName.replace(/\.xlsx$/i, "") + `-with-gantt-grid.xlsx`;
      const outBuf = await wb.xlsx.writeBuffer({
        useSharedStrings: true,
        useStyles: true,
      });
      saveAs(
        new Blob([outBuf], {
          type:
            res.headers?.["content-type"] ||
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        outName
      );
    } catch (e) {
      console.error("Append sheet export error:", e);
      alert(e?.message || "Excel export sırasında hata oluştu.");
    } finally {
      setBusy(false);
    }
  };
  

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            Publish &amp; Embed
          </h2>
          <p className="text-slate-500 mb-4">
            Gantt’ı PNG veya Excel olarak dışa aktar. Excel’de gün/gün grid yeni sayfa olarak eklenir.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportPng}
              disabled={!ready || busy}
              className={`rounded px-4 py-2 text-white ${
                !ready || busy ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
              title={!ready ? "Gantt hazırlanıyor…" : "PNG olarak indir"}
            >
              {busy ? "Hazırlanıyor…" : "Export PNG"}
            </button>

            <button
              onClick={handleExportExcelGridOnly}
              disabled={tasks.length === 0 || busy}
              className={`rounded px-4 py-2 text-white ${
                tasks.length === 0 || busy
                  ? "bg-gray-400"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
              title={
                tasks.length === 0
                  ? "Görev yok"
                  : "Yeni workbook oluştur ve Gantt Grid (Day) yaz"
              }
            >
              Export Excel (Yeni)
            </button>

            <button
              onClick={handleExportExcelAppendSheet}
              disabled={tasks.length === 0 || busy}
              className={`rounded px-4 py-2 text-white ${
                tasks.length === 0 || busy
                  ? "bg-gray-400"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
              title={
                tasks.length === 0
                  ? "Görev yok"
                  : "Mevcut workbook'a 'Gantt Grid (Day)' sayfası ekle"
              }
            >
              Export Excel (Mevcut + Sheet)
            </button>

            {!ready && (
              <span className="text-sm text-slate-500">Gantt hazırlanıyor…</span>
            )}
          </div>

          {/* Gizli render: ekran dışında ama görünür (opacity:0) */}
          {mountHidden && (
            <div
              id="gantt-export-root"
              aria-hidden
              style={{
                position: "absolute",
                left: -10000,
                top: -10000,
                width: 1400,
                opacity: 0,
                pointerEvents: "none",
                background: "#ffffff",
              }}
            >
              <GanttDemo
                workbookId={WORKBOOK_ID}
                initialViewMode={ViewMode.Day}
                initialShowList={true}
                height={500}
                captureRef={captureRef}
                onReady={(ok) => setReady(ok)}
                onTasks={(arr) => setTasks(arr)}
              />
            </div>
          )}
        </div>
      </section>

      <FooterNav />
    </>
  );
}
