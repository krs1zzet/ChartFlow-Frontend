import { Task } from "@rsagiev/gantt-task-react-19";
import { BackendGanttItem } from "../../../services/ganttService"; 

function toMsPrecision(isoOrDate: string | Date): string | Date {
  if (typeof isoOrDate !== "string") return isoOrDate;
  return isoOrDate.replace(/(\.\d{3})\d+(Z)$/, "$1$2");
}

const toDate = (v: string | Date) =>
  new Date(typeof v === "string" ? toMsPrecision(v) : v);

function clamp0To100(n: number | undefined) {
  const x = Number.isFinite(n as number) ? (n as number) : 0;
  return Math.max(0, Math.min(100, x));
}


export function ensureUniqueIdsAndNames(tasks: Task[]): Task[] {
  const seen = new Map<string, number>();
  return tasks.map((t) => {
    const baseId = String(t.id);
    const count = (seen.get(baseId) ?? 0) + 1;
    seen.set(baseId, count);

    if (count === 1) return t; 

    const suffix = ` (${count})`;
    return {
      ...t,
      id: baseId + suffix,   
      name: t.name + suffix, 
    };
  });
}


export function mapBackendToTasks(items: BackendGanttItem[]): Task[] {
  const safeItems = (items ?? []).filter(Boolean);

  const projects = safeItems.filter((x) => x.type === "project");
  const children = safeItems.filter((x) => x.type !== "project");

  const byProject = new Map<string, BackendGanttItem[]>();
  for (const c of children) {
    const pid = c.projectId ?? "__orphans__";
    if (!byProject.has(pid)) byProject.set(pid, []);
    byProject.get(pid)!.push(c);
  }

  const out: Task[] = [];

  for (const p of projects) {
    const pStart = toDate(p.start);
    const pEnd   = toDate(p.end); 

    out.push({
      id: p.id,
      name: p.name,
      start: pStart,
      end: pEnd,
      progress: clamp0To100(p.progress),
      type: "project",
      hideChildren: false,
    });

    const kids = (byProject.get(p.id) ?? [])
      .slice()
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

    for (const k of kids) {
      const kStart = toDate(k.start);
      const kEnd   = toDate(k.end);

      out.push({
        id: k.id,
        name: k.name,
        start: kStart,
        end: k.type === "milestone" ? kStart : kEnd, 
        progress: clamp0To100(k.progress),
        type: k.type as Task["type"],
        dependencies: k.dependencies ?? undefined,
        project: p.id,
      });
    }
  }

  for (const o of byProject.get("__orphans__") ?? []) {
    const s = toDate(o.start);
    const e = toDate(o.end);

    out.push({
      id: o.id,
      name: o.name,
      start: s,
      end: o.type === "milestone" ? s : e,
      progress: clamp0To100(o.progress),
      type: o.type as Task["type"],
      dependencies: o.dependencies ?? undefined,
    });
  }

  return ensureUniqueIdsAndNames(out);
}
