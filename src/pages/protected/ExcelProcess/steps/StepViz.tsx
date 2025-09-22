// src/pages/protected/ExcelProcess/steps/StepViz.tsx
import { useParams } from "react-router";
import React, { useEffect, useState } from "react";
import GanttGoogle from "../../../../components/gantt/google/GanttGoogle";
import FooterNav from "../components/FooterNav";
import { ViewMode, Task } from "@rsagiev/gantt-task-react-19";
import ganttService from "../../../../services/ganttService"; // aynı servisi kullanalım
import type { BackendGanttItem } from "../../../../components/gantt/google/mapperGoogle";
import GanttDemo from "../../../../components/gantt/rsagiev/GanttChart";
import Switch from "../../../../components/Switch";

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
      <section className="mx-auto max-w-6xl px-2 md:px-4 py-6">
        <FooterNav />
        <div className="rounded-2xl border bg-white p-3 md:p-6">
          <div className="flex flex-col mb-4  items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-800">Visualize</h2>


            <div className="flex justify-between w-full py-4">



              <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 open:bg-slate-100">
                <summary className="cursor-pointer select-none text-sm font-medium text-slate-700">💡 Hints</summary>
                <div className="mt-2 space-y-2 text-sm text-slate-600">
                  <p>Gantt görünümünü incele. İstersen <strong>Use Google Gantt</strong> ile Google tabanlı görünüme geç.</p>
                  <p>Görev tarihleri, proje grupları ve ilerlemeleri burada görselleşir. Gün/Hafta/Ay görünümü bileşen seçeneklerine göre değişir.</p>
                  <p>Her şey yolundaysa <strong>Proceed</strong> ile yayınlama ve dışa aktarmaya geç.</p>
                </div>
              </details>
              <div>
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={useGoogle}
                    onChange={setUseGoogle}
                    label=""
                  
              />
                  <span>Change Gantt Format</span>
                </label>
              </div>
            </div>




          </div>

          {!useGoogle ? (
            <GanttDemo
              workbookId={sheetId}
              initialViewMode={ViewMode.Week}
              initialShowList={true}
              height={540}              // 🔒 sabit yükseklik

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
    </>
  );
}
