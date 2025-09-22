// src/pages/protected/ExcelProcess/steps/StepPublish.jsx
import { useParams } from "react-router";
import { useRef, useState, useEffect, useMemo } from "react";
import FooterNav from "../components/FooterNav";
import GanttDemo from "../../../../components/gantt/rsagiev/GanttChart";
import { ViewMode } from "@rsagiev/gantt-task-react-19";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

// Servisler
import excelExportService from "../../../../services/excelExportServicel";
import ganttService from "../../../../services/ganttService";

// Google Gantt’ı gizli render edip PNG almak için
import { Chart } from "react-google-charts";
import {
  GOOGLE_GANTT_COLUMNS,
  mapToGoogleRowsGroupedStrict,
  uniqueProjectIds,
  colorFromIndex,
  sanitizeItems,
  validateItems,
} from "../../../../components/gantt/google/mapperGoogle";

export default function StepPublish() {
  const { sheetId } = useParams();
  const WORKBOOK_ID = sheetId;

  // rsagiev Gantt (Excel grid için tasks üretimi)
  const captureRef = useRef(null);
  const [tasks, setTasks] = useState([]);

  const [busy, setBusy] = useState(false);
  const [mountHidden, setMountHidden] = useState(false);
  useEffect(() => setMountHidden(true), []);

  // Google Gantt (PNG export) için state/ref
  const [googleItems, setGoogleItems] = useState([]);
  const googleHostRef = useRef(null);
  const googleReadyRef = useRef(false);
  const [googleReady, setGoogleReady] = useState(false); // ✅ UI tetikleyen state

  // workbook değiştiğinde hazır bilgisini sıfırla
  useEffect(() => {
    googleReadyRef.current = false;
    setGoogleReady(false);
  }, [WORKBOOK_ID]);

  // Google Gantt verisi (Publish ekranında gizli render)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await ganttService.getGanttData(WORKBOOK_ID);
        if (cancelled) return;
        setGoogleItems(Array.isArray(raw) ? raw : []);
      } catch (e) {
        console.error("Google Gantt data fetch failed:", e);
        setGoogleItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [WORKBOOK_ID]);

  // ---------- PNG EXPORT (Google Gantt) ----------
  const waitFonts = async () => {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {}
    }
  };

  const downloadDataUrl = (dataUrl, filename) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportPng = async () => {
    try {
      setBusy(true);
      if (!googleReady) await new Promise((r) => setTimeout(r, 100));
      await waitFonts();

      const host = googleHostRef.current;
      const svg = host?.querySelector?.("svg");
      if (!svg) {
        alert("Export için Google Gantt hazır değil. Lütfen tekrar deneyin.");
        return;
      }

      // SVG → Canvas → PNG
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svg);
      if (!/^<svg[^>]+xmlns=/.test(source)) {
        source = source.replace(
          /^<svg/,
          '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'
        );
      }
      const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      const rect = svg.getBoundingClientRect();
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(rect.width));
      canvas.height = Math.max(1, Math.round(rect.height));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve();
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = reject;
        img.src = url;
      });

      const dataUrl = canvas.toDataURL("image/png");
      downloadDataUrl(dataUrl, `gantt-${WORKBOOK_ID || "export"}.png`);
    } catch (e) {
      console.error("PNG export failed:", e);
      alert("PNG export sırasında bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  // ---------- EXCEL ORTAK YARDIMCILAR ----------
  const startOfDay = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };
  const startOfISOWeek = (d) => {
    const day = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const s = new Date(d);
    s.setDate(s.getDate() - day);
    return startOfDay(s);
  };
  const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const overlaps = (a1, a2, b1, b2) => a1 <= b2 && a2 >= b1;

  // Day/Week/Month timeline slotlarını üret
  function buildTimeline(mode, minStart, maxEnd) {
    const slots = [];
    if (!isFinite(minStart.getTime()) || !isFinite(maxEnd.getTime()))
      return slots;

    if (mode === "day") {
      let c = startOfDay(minStart),
        last = startOfDay(maxEnd);
      while (c <= last) {
        const s = startOfDay(c),
          e = new Date(s);
        e.setHours(23, 59, 59, 999);
        slots.push({ label: s.toISOString().slice(0, 10), start: s, end: e });
        c = addDays(c, 1);
      }
      return slots;
    }

    if (mode === "week") {
      let c = startOfISOWeek(minStart),
        last = startOfISOWeek(maxEnd);
      while (c <= last) {
        const s = startOfDay(c);
        const e = addDays(s, 6);
        e.setHours(23, 59, 59, 999);
        const label = s.toISOString().slice(0, 10);
        slots.push({ label, start: s, end: e });
        c = addDays(c, 7);
      }
      return slots;
    }

    // month
    let c = startOfMonth(minStart),
      last = startOfMonth(maxEnd);
    while (c <= last) {
      const s = startOfMonth(c),
        e = endOfMonth(s);
      e.setHours(23, 59, 59, 999);
      slots.push({
        label: `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(
          2,
          "0"
        )}`,
        start: s,
        end: e,
      });
      c = new Date(s.getFullYear(), s.getMonth() + 1, 1);
    }
    return slots;
  }

  // Tek bir worksheet’e grid yaz (mode: "day" | "week" | "month")
  function writeGanttGridToWorksheet(ws, allTasks, mode = "day") {
    if (!Array.isArray(allTasks) || allTasks.length === 0) return;

    const validStarts = allTasks
      .map((t) => t?.start?.getTime?.())
      .filter((v) => Number.isFinite(v));
    const validEnds = allTasks
      .map((t) => t?.end?.getTime?.())
      .filter((v) => Number.isFinite(v));
    if (!validStarts.length || !validEnds.length) return;

    const minStart = new Date(Math.min(...validStarts));
    const maxEnd = new Date(Math.max(...validEnds));

    const slots = buildTimeline(mode, minStart, maxEnd);
    if (!slots.length) return;

    const header = [
      "id",
      "name",
      "type",
      "start",
      "end",
      "progress",
      "project",
      "dependencies",
    ];
    const slotHeaders = slots.map((s) => s.label);

    ws.addRow([...header, ...slotHeaders]);
    ws.getRow(1).font = { bold: true };

    ws.columns = [
      { width: 16 },
      { width: 28 },
      { width: 12 },
      { width: 14 },
      { width: 14 },
      { width: 10 },
      { width: 18 },
      { width: 18 },
      ...slotHeaders.map(() => ({
        width: mode === "month" ? 8 : mode === "week" ? 10 : 4,
      })),
    ];

    const writeRow = (t) => {
      const startStr =
        t?.start instanceof Date ? t.start.toISOString().slice(0, 10) : "";
      const endStr =
        t?.end instanceof Date ? t.end.toISOString().slice(0, 10) : "";

      const base = [
        t?.id ?? "",
        t?.name ?? "",
        t?.type ?? "",
        startStr,
        endStr,
        t?.progress ?? "",
        t?.project ?? t?.projectId ?? "",
        Array.isArray(t?.dependencies)
          ? t.dependencies.join(",")
          : t?.dependencies ?? "",
      ];

      const tStart = t?.start instanceof Date ? startOfDay(t.start) : null;

      let tEnd = null;
      if (t?.end instanceof Date) {
        const raw = new Date(t.end);
        const isMidnight =
          raw.getHours() === 0 &&
          raw.getMinutes() === 0 &&
          raw.getSeconds() === 0 &&
          raw.getMilliseconds() === 0;

        const inclusive = isMidnight ? new Date(raw.getTime() - 1) : raw;
        tEnd = new Date(
          inclusive.getFullYear(),
          inclusive.getMonth(),
          inclusive.getDate(),
          23,
          59,
          59,
          999
        );
      }

      let sFix = tStart,
        eFix = tEnd;
      if (sFix && eFix && sFix > eFix) {
        const tmp = sFix;
        sFix = eFix;
        eFix = tmp;
      }

      const cells = slots.map(({ start, end }) =>
        sFix && eFix && overlaps(sFix, eFix, start, end) ? "■" : ""
      );
      const row = ws.addRow([...base, ...cells]);

      const fill =
        t?.type === "project"
          ? "00BA94"
          : t?.type === "milestone"
          ? "EE7755"
          : "3983EB";

      const startIdx = header.length + 1;
      cells.forEach((v, i) => {
        if (!v) return;
        const cell = row.getCell(startIdx + i);
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${fill}` },
        };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.font = { color: { argb: "FFFFFFFF" }, bold: true };
        cell.value = "";
      });

      ws.addRow([" "]);
      ws.lastRow.height = 6;
    };

    const projects = allTasks.filter((t) => t?.type === "project");
    const others = allTasks.filter((t) => t?.type !== "project");

    projects.forEach((p) => {
      writeRow(p);
      others
        .filter((o) => (o?.project ?? o?.projectId) === p?.id)
        .forEach(writeRow);
    });

    others
      .filter(
        (o) => !projects.some((p) => (o?.project ?? o?.projectId) === p?.id)
      )
      .forEach(writeRow);

    ws.views = [{ state: "frozen", ySplit: 1, xSplit: 8 }];
  }

  // ---------- EXCEL EXPORT: YENİ WORKBOOK (3 sheet: Day/Week/Month) ----------
  const handleExportExcelGridOnly = async () => {
    if (!tasks || tasks.length === 0) return;

    const wb = new ExcelJS.Workbook();
    for (const mode of ["day", "week", "month"]) {
      const title = `Gantt Grid (${mode[0].toUpperCase() + mode.slice(1)})`;
      const ws = wb.addWorksheet(title);
      writeGanttGridToWorksheet(ws, tasks, mode);
    }

    const buf = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `gantt-grid-day-week-month-${WORKBOOK_ID || "export"}.xlsx`
    );
  };

  // ---------- EXCEL EXPORT: MEVCUT WORKBOOK’A 3 SHEET EKLE ----------
  const handleExportExcelAppendSheet = async () => {
    if (!tasks || tasks.length === 0) return;
    try {
      setBusy(true);

      const res = await excelExportService.getWorkbookXlsx(WORKBOOK_ID, true);
      const blob = new Blob([res.data], {
        type:
          res.headers?.["content-type"] ||
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(await blob.arrayBuffer());

      const anyWb = wb;
      const model = anyWb.model || anyWb._model;
      if (model) {
        delete model.themes;
        if (model.workbookPr) delete model.workbookPr.defaultThemeVersion;
      }
      wb.calcProperties.fullCalcOnLoad = true;

      for (const mode of ["day", "week", "month"]) {
        const base = `Gantt Grid (${mode[0].toUpperCase() + mode.slice(1)})`;
        let name = base,
          i = 1;
        while (wb.getWorksheet(name)) {
          i++;
          name = `${base} ${i}`;
        }
        const ws = wb.addWorksheet(name);
        writeGanttGridToWorksheet(ws, tasks, mode);
      }

      const out = await wb.xlsx.writeBuffer({
        useSharedStrings: true,
        useStyles: true,
      });
      saveAs(
        new Blob([out], {
          type:
            res.headers?.["content-type"] ||
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        `workbook-${WORKBOOK_ID || "export"}-with-gantt-grid-3sheets.xlsx`
      );
    } catch (e) {
      console.error("Append sheet export error:", e);
      alert(e?.message || "Excel export sırasında hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  // ---------- Google Gantt’ı gizli render (PNG) ----------
  const safeGoogleItems = useMemo(
    () => sanitizeItems(googleItems),
    [googleItems]
  );
  useMemo(() => validateItems(safeGoogleItems), [safeGoogleItems]);

  const googleData = useMemo(
    () => [
      GOOGLE_GANTT_COLUMNS,
      ...mapToGoogleRowsGroupedStrict(safeGoogleItems),
    ],
    [safeGoogleItems]
  );
  const googlePalette = useMemo(() => {
    const projects = uniqueProjectIds(safeGoogleItems);
    return projects.map((_, idx) => colorFromIndex(idx));
  }, [safeGoogleItems]);

  const computedGoogleHeight = useMemo(() => {
    const rowCount = Math.max(0, googleData.length - 1);
    const headerPx = 70;
    const rowGapPx = 6;
    return Math.max(500, headerPx + rowCount * (28 + rowGapPx));
  }, [googleData]);

  const googleOptions = useMemo(
    () => ({
      height: computedGoogleHeight,
      gantt: {
        sortTasks: false,
        trackHeight: 28,
        barHeight: 22,
        percentEnabled: true,
        criticalPathEnabled: false,
        palette: googlePalette,
        labelStyle: { fontName: "Inter, system-ui, sans-serif", fontSize: 12 },
        innerGridTrack: { fill: "#f6f7fb" },
        innerGridDarkTrack: { fill: "#edf0f6" },
        innerGridHorizLine: { stroke: "#e5e7eb" },
      },
    }),
    [computedGoogleHeight, googlePalette]
  );

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-xl font-semibold text-slate-800 mb-4 text-center">
            Publish &amp; Embed
          </h2>
          <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 open:bg-slate-100">
            <summary className="cursor-pointer select-none text-sm font-medium text-slate-700">
              💡 Hints
            </summary>
            <div className="mt-2 space-y-2 text-sm text-slate-600">
              <p>
                <strong>Export PNG</strong> ile grafiği dışa aktar. Google Gantt
                hazır olduğunda buton aktif olur.
              </p>
              <p>
                Sadece Gantt ızgarası için{" "}
                <strong>Export Gantt (Only Gantt)</strong>; mevcut workbook’a üç
                sayfa eklemek için{" "}
                <strong>Export Excel (Current Data + Gantt)</strong>.
              </p>
              <p>
                Dışa aktarmadan önce tarih aralıklarını ve proje–görev
                ilişkilerini doğrula; hücre boyaması bunlara göre yapılır.
              </p>
            </div>
          </details>

          <p className="text-slate-500 mb-4 text-center">
            
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3">
            <button
              onClick={handleExportPng}
              disabled={busy || !googleReady}
              className={`rounded px-4 py-2 text-white ${
                busy || !googleReady
                  ? "bg-gray-400"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
              title={
                !googleReady ? "Google Gantt hazırlanıyor…" : "PNG olarak indir"
              }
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
                  : "Yeni workbook oluştur ve Day+Week+Month gridlerini yaz"
              }
            >
              Export Gantt (Only Gantt)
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
                  : "Mevcut workbook'a Day+Week+Month grid sayfaları ekle"
              }
            >
              Export Excel (Current Data + Gantt)
            </button>

            {!googleReady && (
              <span className="text-sm text-slate-500">
                Google Gantt hazırlanıyor…
              </span>
            )}
          </div>

          {/* Gizli Google Chart (PNG için) */}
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
              <div className="w-full overflow-x-auto">
                <div className="min-w-[640px]" ref={googleHostRef}>
                  <Chart
                    chartType="Gantt"
                    width="100%"
                    height={`${computedGoogleHeight}px`}
                    data={googleData}
                    options={googleOptions}
                    loader={<div>Loading chart…</div>}
                    chartEvents={[
                      {
                        eventName: "ready",
                        callback: () => {
                          googleReadyRef.current = true;
                          setGoogleReady(true); // ✅ re-render
                        },
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Gizli rsagiev (Excel grid için tasks üretimi) */}
          {mountHidden && (
            <div
              style={{
                position: "absolute",
                left: -20000,
                top: -20000,
                opacity: 0,
              }}
            >
              <GanttDemo
                workbookId={WORKBOOK_ID}
                initialViewMode={ViewMode.Day}
                initialShowList={true}
                height={500}
                captureRef={captureRef}
                onReady={() => {}}
                onTasks={(arr) => setTasks(arr)}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
