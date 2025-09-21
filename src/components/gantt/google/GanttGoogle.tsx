// components/gantt/google/GanttGoogle.tsx
import React, { useMemo } from "react";
import { Chart } from "react-google-charts";
import { BackendGanttItem } from "../../../services/ganttService";
import { mapBackendToGoogleData } from "./mapperGoogle";

export type GanttGoogleProps = {
  items: BackendGanttItem[];
  height?: number;
  trackHeight?: number;
};

export default function GanttGoogle({ items, height = 700, trackHeight = 28 }: GanttGoogleProps) {
  const data = useMemo(() => mapBackendToGoogleData(items), [items]);

  return (
    <Chart
      chartType="Gantt"
      width="100%"
      height={`${height}px`}
      data={data as any}
      options={{
        gantt: {
          trackHeight,
          barHeight: trackHeight - 6,
          percentEnabled: true,
        },
      }}
      // google charts bazen tip-check’e takılabilir, o nedenle types gevşek.
      loader={<div className="p-4">Google Gantt yükleniyor…</div>}
    />
  );
}
