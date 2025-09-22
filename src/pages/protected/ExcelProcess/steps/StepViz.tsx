// src/pages/protected/ExcelProcess/steps/StepViz.tsx
import { useParams } from "react-router";
import React, { useEffect, useState } from "react";
import GanttGoogle from "../../../../components/gantt/google/GanttGoogle";
import FooterNav from "../components/FooterNav";
import { ViewMode, Task } from "@rsagiev/gantt-task-react-19";
import ganttService from "../../../../services/ganttService"; // aynı servisi kullanalım
import type { BackendGanttItem } from "../../../../components/gantt/google/mapperGoogle";
import GanttDemo from "../../../../components/gantt/rsagiev/GanttChart";

export default function StepViz() {
  const { sheetId } = useParams();
  const [useGoogle, setUseGoogle] = useState(false);
  const [googleItems, setGoogleItems] = useState<BackendGanttItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");

  // Google görünümü seçiliyken ve items yokken fetch et
  useEffect(() => {
    if (!useGoogle || !sheetId) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const raw = await ganttService.getGanttData(sheetId);
        if (cancelled) return;
        // raw zaten BackendGanttItem yapısında ise direkt set edebilirsin
        setGoogleItems(raw as BackendGanttItem[]);
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? "Google Gantt verisi alınamadı.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [useGoogle, sheetId]);

  return (
    <>
      <section className="px-2 md:px-4 py-6">
        <div className="rounded-2xl border bg-white p-3 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-800">Visualize</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useGoogle}
                onChange={(e) => setUseGoogle(e.target.checked)}
              />
              <span>Use Google Gantt</span>
            </label>
          </div>

          {!useGoogle ? (
            <GanttDemo
              workbookId={sheetId}
              initialViewMode={ViewMode.Day}
              initialShowList={true}
              height={720}              // 🔒 sabit yükseklik

            />
          ) : (
            <>
              {loading && <div className="p-4">Loading Google Gantt…</div>}
              {err && <div className="p-4 text-red-600">{err}</div>}
              {!loading && !err && (
                <GanttGoogle
                  items={googleItems}
                  trackHeight={28}
                  percentEnabled={true}
                  criticalPath={false}
                  autoHeight={true}         // ✅ (opsiyonel; default zaten true)
                />
              )}
            </>
          )}
        </div>
      </section>
      <FooterNav />
    </>
  );
}
