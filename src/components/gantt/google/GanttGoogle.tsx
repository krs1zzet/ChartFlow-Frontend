import React, { useMemo, useRef, useState } from "react";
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
    height?: number;            // default 720
    trackHeight?: number;       // default 28
    percentEnabled?: boolean;   // default true
    criticalPath?: boolean;     // default false
    autoHeight?: boolean;       // 🔹 eklendi (default true)

};

const GanttGoogle: React.FC<Props> = ({
    items,
    height = 720,
    trackHeight = 28,
    percentEnabled = true,
    criticalPath = false,
    autoHeight = true,       // 🔹 eklendi (default true)

}) => {
    // 0) Veri sanitizasyonu (ID/Name uniq + ISO güvenliği)
    const safeItems = useMemo(() => sanitizeItems(items), [items]);

    // İsteğe bağlı: konsolda hangi satırlar atlandı / sorun var gör
    useMemo(() => validateItems(safeItems), [safeItems]);

    // 1) Veri (KATI: proje → kendi task’ları → sonraki proje …)
    const data = useMemo(() => {
        return [GOOGLE_GANTT_COLUMNS, ...mapToGoogleRowsGroupedStrict(safeItems)];
    }, [safeItems]);
    // 1.1) Otomatik yükseklik
    const computedHeight = useMemo(() => {
        const rowCount = Math.max(0, data.length - 1);  // header hariç
        const headerPx = 70;        // zaman bandı için güvenli pay
        const rowGapPx = 6;
        const need = headerPx + rowCount * (trackHeight + rowGapPx);
        return autoHeight ? Math.max(height, need) : height; // 🔹
      }, [data, height, trackHeight, autoHeight]);

    // 2) Aynı projeye aynı renk
    const palette = useMemo(() => {
        const projects = uniqueProjectIds(safeItems); // alfabetik stabil
        return projects.map((_, idx) => colorFromIndex(idx)); // HEX
    }, [safeItems]);

    // 3) PNG export
    const wrapperRef = useRef<any>(null);
    const [pngUri, setPngUri] = useState<string | null>(null);
    const handleGetPng = () => {
        try {
            const chart = wrapperRef.current?.getChart?.();
            const uri = chart?.getImageURI?.();
            setPngUri(uri || null);
            if (!uri) console.warn("[GanttGoogle] getImageURI() empty — browser may not support it.");
        } catch (e) {
            console.error("[GanttGoogle] PNG export failed:", e);
            setPngUri(null);
        }
    };

    const handleExportCsv = () => {
        const header = (GOOGLE_GANTT_COLUMNS as any[]).map((c) => c.label);
        const rows = data.slice(1).map((r: any[]) =>
            r.map((cell) => (cell instanceof Date ? cell.toISOString() : String(cell ?? "")))
        );
        const csv = [header, ...rows].map((line) => line.map(csvEscape).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        download(url, "gantt-google.csv");
        URL.revokeObjectURL(url);
    };

    // Range göstergesi
    const [minDate, maxDate] = useMemo(() => {
        let min = Number.POSITIVE_INFINITY, max = Number.NEGATIVE_INFINITY;
        for (let i = 1; i < data.length; i++) {
            const s = (data[i][3] as Date)?.getTime?.() ?? NaN;
            const e = (data[i][4] as Date)?.getTime?.() ?? NaN;
            if (!Number.isNaN(s)) min = Math.min(min, s);
            if (!Number.isNaN(e)) max = Math.max(max, e);
        }
        return [isFinite(min) ? new Date(min) : null, isFinite(max) ? new Date(max) : null] as const;
    }, [data]);

    const options = useMemo(
        () => ({
          height: computedHeight,
          gantt: {
            sortTasks: false,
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
        <div className="w-full space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm text-slate-600">
                    <strong>Range:</strong>{" "}
                    {minDate ? minDate.toISOString().slice(0, 10) : "-"} →{" "}
                    {maxDate ? maxDate.toISOString().slice(0, 10) : "-"}
                </div>
                <div className="flex gap-2">
                    <button onClick={handleGetPng} className="rounded bg-slate-800 px-3 py-1.5 text-white">
                        Export PNG
                    </button>
                    <button onClick={handleExportCsv} className="rounded bg-slate-600 px-3 py-1.5 text-white">
                        Export CSV
                    </button>
                    {pngUri && (
                        <a className="ml-1 underline text-blue-700" href={pngUri} download="gantt-google.png">
                            Download PNG
                        </a>
                    )}
                </div>
            </div>

            <Chart
                chartType="Gantt"
                width="100%"
                height={`${computedHeight}px`}   // ⬅️ sabit 720 yerine
                data={data as any}
                options={options as any}
                loader={<div>Loading chart…</div>}
                chartEvents={[{ eventName: "ready", callback: ({ chartWrapper }) => (wrapperRef.current = chartWrapper) }]}
            />
        </div>
    );
};

export default GanttGoogle;

// --- helpers ------------------------------------------------------------
function csvEscape(s: string) {
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function download(href: string, filename: string) {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}
