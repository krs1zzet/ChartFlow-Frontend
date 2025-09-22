import React, { useMemo, useRef } from "react";
import { Chart } from "react-google-charts";
import {
  GOOGLE_GANTT_COLUMNS,
  mapToGoogleRowsGroupedStrict,
  uniqueProjectIds,
  colorFromIndex,
  BackendGanttItem,
  sanitizeItems,
  validateItems,
} from "./mapperGoogle";

type Props = {
  items: BackendGanttItem[];
  /** Min yükseklik; autoHeight=true iken taban değer olarak kullanılır */
  height?: number;            // default 720
  trackHeight?: number;       // default 28
  percentEnabled?: boolean;   // default true
  criticalPath?: boolean;     // default false
  /** Satır sayısına göre yüksekliği otomatik hesapla */
  autoHeight?: boolean;       // default true
};

const GanttGoogle: React.FC<Props> = ({
  items,
  height = 720,
  trackHeight = 28,
  percentEnabled = true,
  criticalPath = false,
  autoHeight = true,
}) => {
  // 0) Veri sanitizasyonu (ID/Name uniq + ISO güvenliği)
  const safeItems = useMemo(() => sanitizeItems(items), [items]);

  // İsteğe bağlı: konsolda hangi satırlar atlandı / sorun var gör
  useMemo(() => validateItems(safeItems), [safeItems]);

  // 1) Veri (KATI: proje → kendi task’ları → sonraki proje …)
  const data = useMemo(
    () => [GOOGLE_GANTT_COLUMNS, ...mapToGoogleRowsGroupedStrict(safeItems)],
    [safeItems]
  );

  // 2) Aynı projeye aynı renk
  const palette = useMemo(() => {
    const projects = uniqueProjectIds(safeItems); // alfabetik stabil
    return projects.map((_, idx) => colorFromIndex(idx)); // HEX
  }, [safeItems]);

  // 3) Dinamik yükseklik
  const wrapperRef = useRef<any>(null);
  const computedHeight = useMemo(() => {
    const rowCount = Math.max(0, data.length - 1); // header hariç
    const headerPx = 70;        // zaman bandı için güvenli pay
    const rowGapPx = 6;
    const need = headerPx + rowCount * (trackHeight + rowGapPx);
    return autoHeight ? Math.max(height, need) : height;
  }, [data, height, trackHeight, autoHeight]);

  const options = useMemo(
    () => ({
      height: computedHeight,
      gantt: {
        sortTasks: false, // sıralama bizde
        trackHeight,
        barHeight: Math.max(16, trackHeight - 6),
        percentEnabled,
        criticalPathEnabled: criticalPath,
        palette,
        labelStyle: { fontName: "Inter, system-ui, sans-serif", fontSize: 12 },
        innerGridTrack:     { fill: "#f6f7fb" },
        innerGridDarkTrack: { fill: "#edf0f6" },
        innerGridHorizLine: { stroke: "#e5e7eb" },
      },
    }),
    [computedHeight, trackHeight, percentEnabled, criticalPath, palette]
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[640px]">
        <Chart
          chartType="Gantt"
          width="100%"
          height={`${computedHeight}px`}
          data={data as any}
          options={options as any}
          loader={<div>Loading chart…</div>}
          chartEvents={[
            {
              eventName: "ready",
              callback: ({ chartWrapper }) => {
                wrapperRef.current = chartWrapper;
              },
            },
          ]}
        />
      </div>
    </div>
  );
};

export default GanttGoogle;
