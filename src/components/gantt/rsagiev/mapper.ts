import { Task } from "@rsagiev/gantt-task-react-19";
import { BackendGanttItem } from "../../../services/ganttService"; // senin DTO tipin (id,name,start,end,progress,type,dependencies,projectId)

// ---- Yardımcılar: sadece ms'e kırp, başka hiçbir tarih oynama yok ----
function toMsPrecision(isoOrDate: string | Date): string | Date {
  if (typeof isoOrDate !== "string") return isoOrDate;
  // "....999999999Z" -> "....999Z"
  return isoOrDate.replace(/(\.\d{3})\d+(Z)$/, "$1$2");
}

const toDate = (v: string | Date) =>
  new Date(typeof v === "string" ? toMsPrecision(v) : v);

function clamp0To100(n: number | undefined) {
  const x = Number.isFinite(n as number) ? (n as number) : 0;
  return Math.max(0, Math.min(100, x));
}

/**
 * Aynı id'ye/isme sahip task'ları "(2)", "(3)" ... ekleyerek benzersizleştirir.
 * - Hem id'yi hem name'i suffix'ler.
 * - dependencies'i değiştirmez (backend'ten benzersiz id gelmesi idealdir).
 * - Proje satırlarına da uygulanır; sadece task'lara uygulamak istersen tip filtreleyebilirsin.
 */
export function ensureUniqueIdsAndNames(tasks: Task[]): Task[] {
  const seen = new Map<string, number>(); // key: id (string)
  return tasks.map((t) => {
    const baseId = String(t.id);
    const count = (seen.get(baseId) ?? 0) + 1;
    seen.set(baseId, count);

    if (count === 1) return t; // ilk kez görülen -> dokunma

    const suffix = ` (${count})`;
    return {
      ...t,
      id: baseId + suffix,   // Gantt iç key/id benzersiz olsun
      name: t.name + suffix, // listede de ayırt edilsin
    };
  });
}

/**
 * Backend -> Gantt Task map'i:
 * - Tarihleri sadece JS Date'in desteklediği milisaniyeye kırpar.
 * - Hiçbir +1 ms/gün yapmaz; backend ne verdiyse onu kullanır.
 */
export function mapBackendToTasks(items: BackendGanttItem[]): Task[] {
  const safeItems = (items ?? []).filter(Boolean);

  // Projeler ve çocukları ayır
  const projects = safeItems.filter((x) => x.type === "project");
  const children = safeItems.filter((x) => x.type !== "project");

  // projectId -> children map
  const byProject = new Map<string, BackendGanttItem[]>();
  for (const c of children) {
    const pid = c.projectId ?? "__orphans__";
    if (!byProject.has(pid)) byProject.set(pid, []);
    byProject.get(pid)!.push(c);
  }

  const out: Task[] = [];

  // Proje satırları
  for (const p of projects) {
    const pStart = toDate(p.start);
    const pEnd   = toDate(p.end); // inclusive gelebilir; olduğu gibi veriyoruz

    out.push({
      id: p.id,
      name: p.name,
      start: pStart,
      end: pEnd,
      progress: clamp0To100(p.progress),
      type: "project",
      hideChildren: false,
    });

    // Çocukları zaman sırasına göre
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
        end: k.type === "milestone" ? kStart : kEnd, // milestone: start==end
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

  // En sonda: aynı id/isimli taskları benzersizleştir
  return ensureUniqueIdsAndNames(out);
}
