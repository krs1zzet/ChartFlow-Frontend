// src/components/gantt/mapper.ts
import { Task } from "@rsagiev/gantt-task-react-19";
import { BackendGanttItem } from "../../services/ganttService";

const toDate = (v: string | Date) => new Date(v);

function clamp0To100(n: number | undefined) {
  const x = Number.isFinite(n as number) ? (n as number) : 0;
  return Math.max(0, Math.min(100, x));
}

/**
 * Yalnızca TAM GÜN bloklarında (start=00:00 ve end=00:00) end'i bir gün ileri al.
 * Yarım gün / saatli aralıklarda hiç dokunma.
 */
function addOneDayIfFullDayBlock(start: Date, end: Date) {
  const startIsMidnight =
    start.getHours() === 0 &&
    start.getMinutes() === 0 &&
    start.getSeconds() === 0 &&
    start.getMilliseconds() === 0;

  const endIsMidnight =
    end.getHours() === 0 &&
    end.getMinutes() === 0 &&
    end.getSeconds() === 0 &&
    end.getMilliseconds() === 0;

  if (startIsMidnight && endIsMidnight) {
    const x = new Date(end);
    x.setDate(x.getDate() + 1);
    return x;
  }
  return end;
}

export function mapBackendToTasks(items: BackendGanttItem[]): Task[] {
  // id tekilleştir
  const byId = new Map<string, BackendGanttItem>();
  for (const it of items) {
    if (it?.id) byId.set(it.id, it);
  }
  const uniq = [...byId.values()];

  const projects = uniq.filter((x) => x.type === "project");
  const children = uniq.filter((x) => x.type !== "project");

  // projectId -> children
  const byProject = new Map<string, BackendGanttItem[]>();
  for (const c of children) {
    const pid = c.projectId ?? "__orphans__";
    if (!byProject.has(pid)) byProject.set(pid, []);
    byProject.get(pid)!.push(c);
  }

  const out: Task[] = [];

  // Projeler
  for (const p of projects) {
    const pStart = toDate(p.start);
    const pEndRaw = toDate(p.end);
    const pEnd = addOneDayIfFullDayBlock(pStart, pEndRaw); // inclusive görünüm yalnızca tam günlerde

    out.push({
      id: p.id,
      name: p.name,
      start: pStart,
      end: pEnd,
      progress: clamp0To100(p.progress),
      type: "project",
      hideChildren: false,
    });

    // Çocuklar (opsiyonel: kronolojik sıraya koy)
    const kids = (byProject.get(p.id) ?? []).slice().sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    for (const k of kids) {
      const kStart = toDate(k.start);
      const kEndRaw = toDate(k.end);
      // milestone ise aynen bırak; diğerlerinde yalnızca tam gün bloklarına +1 gün
      const kEnd =
        k.type === "milestone" ? kEndRaw : addOneDayIfFullDayBlock(kStart, kEndRaw);

      out.push({
        id: k.id,
        name: k.name,
        start: kStart,
        end: kEnd,
        progress: clamp0To100(k.progress),
        type: k.type as Task["type"],
        dependencies: k.dependencies ?? undefined,
        project: p.id,
      });
    }
  }

  // Sahipsiz görevler (projectId yok)
  for (const o of byProject.get("__orphans__") ?? []) {
    const s = toDate(o.start);
    const eRaw = toDate(o.end);
    const e = o.type === "milestone" ? eRaw : addOneDayIfFullDayBlock(s, eRaw);

    out.push({
      id: o.id,
      name: o.name,
      start: s,
      end: e,
      progress: clamp0To100(o.progress),
      type: o.type as Task["type"],
      dependencies: o.dependencies ?? undefined,
    });
  }

  // Son emniyet: id bazında tekrar tekilleştir
  return Array.from(new Map(out.map((t) => [t.id, t])).values());
}
