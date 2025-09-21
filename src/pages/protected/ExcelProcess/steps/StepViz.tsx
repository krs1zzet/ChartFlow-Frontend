// pages/.../StepViz.tsx
import { useParams } from "react-router";
import React, { useState } from "react";
import FooterNav from "../components/FooterNav";
import { ViewMode, Task } from "@rsagiev/gantt-task-react-19";
import GanttDemo from "../../../../components/gantt/rsagiev/GanttChart";
import GanttGoogle from "../../../../components/gantt/google/GanttGoogle";

export default function StepViz() {
  const { sheetId } = useParams();
  const [useGoogle, setUseGoogle] = useState(false);
  const [tasksForGoogle, setTasksForGoogle] = useState<any[]>([]); // BackendGanttItem[] değil; GanttDemo raw çekiyorsa gerekebilir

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
              // onTasks: istersen Task[]'tan BackendGanttItem'a geri map'lersin.
              onTasks={(tasks: Task[]) => {
                // Eğer GanttDemo içinde raw backend items'a ulaşamıyorsan,
                // buradan ters map yapmak gerekir (Task → BackendGanttItem).
                // Daha kolayı: GanttDemo fetch ettiği raw backend'i parent'a da göndersin.
                setTasksForGoogle(prev => prev); // placeholder; istersen kaldır
              }}
            />
          ) : (
            // Buraya backend'den gelen ham item'ları ver.
            // Eğer onları StepViz'te tutmuyorsan, GanttDemo'ya "onRaw" gibi ek bir prop ile aktartabilirsin.
            <GanttGoogle
              items={
                // TODO: buraya BackendGanttItem[] ver
                // örnek boş:
                []
              }
              height={700}
              trackHeight={28}
            />
          )}
        </div>
      </section>
      <FooterNav />
    </>
  );
}
