// components/gantt/google/mapperGoogle.ts
import { BackendGanttItem } from "../../../services/ganttService";

function toDate(v: string | Date): Date {
  return v instanceof Date ? v : new Date(v);
}

function depsToString(deps?: string | string[] | null): string | null {
  if (!deps) return null;
  return Array.isArray(deps) ? deps.join(",") : deps;
}

/**
 * Google Gantt için 2D tablo verisi döner.
 * İlk satır kolon tanımlarıdır.
 */
export function mapBackendToGoogleData(items: BackendGanttItem[]) {
  const header = [
    { type: "string", label: "Task ID" },
    { type: "string", label: "Task Name" },
    { type: "string", label: "Resource" },
    { type: "date", label: "Start Date" },
    { type: "date", label: "End Date" },
    { type: "number", label: "Duration" },
    { type: "number", label: "Percent Complete" },
    { type: "string", label: "Dependencies" },
  ] as const;

  const rows = (items ?? []).map((it) => {
    const start = toDate(it.start);
    const end = toDate(it.end);

    // milestone ise duration 0 (ama Start/End yine veriyoruz)
    const isMilestone = it.type === "milestone" || start.getTime() === end.getTime();

    return [
      String(it.id),
      it.name,
      it.projectId ?? null,            // Resource: proje id'sini resource gibi kullanabiliriz (gruplama için)
      start,
      end,
      isMilestone ? 0 : null,          // Start & End varken Duration null olmalı; milestone 0
      Math.max(0, Math.min(100, Number(it.progress) || 0)),
      depsToString(it.dependencies),
    ];
  });

  return [header, ...rows];
}
