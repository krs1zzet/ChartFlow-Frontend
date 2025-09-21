// --- Types --------------------------------------------------------------
export type BackendGanttItem = {
  id: string;
  name: string;
  start: string | Date;        // backend Instant ISO (UTC) ya da Date
  end: string | Date;
  progress: number;            // 0..100
  type: "project" | "task" | "milestone";
  dependencies?: string[] | null;
  projectId?: string | null;
};

// Google Gantt beklenen kolon tanımı (8 sütun)
export const GOOGLE_GANTT_COLUMNS = [
  { type: "string", label: "Task ID" },
  { type: "string", label: "Task Name" },
  { type: "string", label: "Resource" }, // == projectId (renk için)
  { type: "date",   label: "Start Date" },
  { type: "date",   label: "End Date" },
  { type: "number", label: "Duration" }, // null -> Start/End kullan
  { type: "number", label: "Percent Complete" },
  { type: "string", label: "Dependencies" },
];

// --- Helpers ------------------------------------------------------------
/** "....999999999Z" → "....999Z" (Safari/Chromium için güvenli) */
function normalizeIsoMs(v: string) {
  return v.replace(/(\.\d{3})\d+(Z)$/, "$1$2");
}
export function toDate(v: string | Date): Date {
  return new Date(typeof v === "string" ? normalizeIsoMs(v) : v);
}
export function clamp0To100(n: number | undefined) {
  const x = Number.isFinite(n as number) ? (n as number) : 0;
  return Math.max(0, Math.min(100, x));
}

/** Proje ID’leri (renk paleti için stabil sıra — alfabetik) */
export function uniqueProjectIds(items: BackendGanttItem[]): string[] {
  const ids = new Set<string>();
  for (const it of items) if (it.type === "project") ids.add(it.id);
  return Array.from(ids).sort();
}

/** Basit HSL→HEX (Google Gantt `palette` HEX ister) */
export function hslToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}
export function colorFromIndex(i: number) {
  const hue = (i * 47) % 360;
  return hslToHex(hue, 60, 55);
}

// --- Sanitize + Validate ------------------------------------------------

/**
 * 1) Tarih ISO güvenliği
 * 2) ID uniq garantisi:
 *    - globalde aynı ID tekrar ederse -> id = `${id}__${projectId || "NOPROJ"}`
 * 3) İsim uniq kuralı:
 *    - aynı isim birden fazla projede görülürse -> name = `${name} (${projectId})`
 */
export function sanitizeItems(items: BackendGanttItem[]): BackendGanttItem[] {
  const out: BackendGanttItem[] = [];
  const seenIds = new Map<string, string>();      // id -> projectId
  const nameMap = new Map<string, Set<string>>(); // name -> set(projectId)

  // ilk pass: isim->proj haritası
  for (const it of items) {
    if (it.type === "task" || it.type === "milestone") {
      const pid = it.projectId ?? "NOPROJ";
      if (!nameMap.has(it.name)) nameMap.set(it.name, new Set());
      nameMap.get(it.name)!.add(pid);
    }
  }

  for (const it of items) {
    const clone: BackendGanttItem = { ...it };

    // Tarih düzeltmesi (string ise normalize)
    if (typeof clone.start === "string") clone.start = normalizeIsoMs(clone.start);
    if (typeof clone.end === "string")   clone.end   = normalizeIsoMs(clone.end);

    // ID uniq
    const pid = (clone.projectId ?? "NOPROJ");
    if (seenIds.has(clone.id)) {
      const owner = seenIds.get(clone.id);
      if (owner !== pid) {
        clone.id = `${clone.id}__${pid}`;
      } else {
        // aynı proje içinde aynı id tekrar ediyorsa index ekleriz
        let bump = 2;
        while (seenIds.has(`${clone.id}__${bump}`)) bump++;
        clone.id = `${clone.id}__${bump}`;
      }
    }
    seenIds.set(clone.id, pid);

    // İsim uniq: aynı isim birden fazla projede varsa => adı suffixle
    if ((clone.type === "task" || clone.type === "milestone")) {
      const projSet = nameMap.get(clone.name);
      if (projSet && projSet.size > 1) {
        clone.name = `${clone.name} (${pid})`;
      }
    }

    out.push(clone);
  }
  return out;
}

type RowIssue = { id: string; reason: string; start?: any; end?: any; projectId?: string };

export function validateItems(items: BackendGanttItem[]) {
  const issues: RowIssue[] = [];
  const ids = new Set<string>();

  for (const it of items) {
    // 1) ID tekilliği
    if (ids.has(it.id)) {
      issues.push({ id: it.id, reason: "DUPLICATE_ID" });
      continue;
    }
    ids.add(it.id);

    // 2) Tarihler
    const s = toDate(it.start as any);
    const e = toDate(it.type === "milestone" ? it.start as any : it.end as any);
    const sOK = Number.isFinite(s.getTime());
    const eOK = Number.isFinite(e.getTime());
    if (!sOK || !eOK) {
      issues.push({ id: it.id, reason: "INVALID_DATE", start: it.start, end: it.end });
      continue;
    }
    if (it.type !== "milestone" && e.getTime() < s.getTime()) {
      issues.push({ id: it.id, reason: "END_BEFORE_START", start: it.start, end: it.end });
      continue;
    }

    // 3) Task ise projectId şart (renk/sıra için)
    if (it.type !== "project" && !it.projectId) {
      issues.push({ id: it.id, reason: "MISSING_PROJECT_ID" });
    }
  }

  if (issues.length) {
    // eslint-disable-next-line no-console
    console.table(issues);
  }
  return issues;
}

// --- Strict grouping mapper --------------------------------------------
/**
 * KATI BLOK SIRALAMA:
 * - Projeleri, en erken başlangıca göre (eşitlikte input sırası) dizer.
 * - Her projenin ALTINA kendi tüm task’larını (start’a göre) yazar.
 * - projectId’siz task’ları (orphans) en sona tek blok olarak ekler.
 */
export function mapToGoogleRowsGroupedStrict(items: BackendGanttItem[]) {
  const rows: any[] = [];

  // input sırası için index
  const firstIndex: Record<string, number> = {};
  items.forEach((it, idx) => {
    if (it.type === "project" && firstIndex[it.id] === undefined) firstIndex[it.id] = idx;
  });

  type Bucket = {
    project: BackendGanttItem;
    tasks: BackendGanttItem[];
    minStart: number;
  };

  const bucketsById = new Map<string, Bucket>();
  const orphans: BackendGanttItem[] = [];

  // Projeleri kovala
  for (const it of items) {
    if (it.type === "project") {
      const s = toDate(it.start).getTime();
      bucketsById.set(it.id, { project: it, tasks: [], minStart: s });
    }
  }

  // Task’ları dağıt
  for (const it of items) {
    if (it.type === "project") continue;
    const pid = it.projectId ?? null;
    if (!pid || !bucketsById.has(pid)) {
      orphans.push(it);
      continue;
    }
    const b = bucketsById.get(pid)!;
    b.tasks.push(it);
    b.minStart = Math.min(b.minStart, toDate(it.start).getTime());
  }

  // Proje blok sırası
  const buckets = Array.from(bucketsById.values()).sort((a, b) => {
    if (a.minStart !== b.minStart) return a.minStart - b.minStart;
    return (firstIndex[a.project.id] ?? 0) - (firstIndex[b.project.id] ?? 0);
  });

  // satır eklemeyi güvenli yapan yardımcı
  const safePushTaskRow = (arr: any[], t: BackendGanttItem, resource: string) => {
    const s = toDate(t.start);
    const e = t.type === "milestone" ? s : toDate(t.end);
    const sMs = s.getTime(), eMs = e.getTime();
    if (!Number.isFinite(sMs) || !Number.isFinite(eMs)) {
      console.warn("[Gantt] skip INVALID_DATE:", t.id, t.start, t.end);
      return;
    }
    if (t.type !== "milestone" && eMs < sMs) {
      console.warn("[Gantt] skip END_BEFORE_START:", t.id, t.start, t.end);
      return;
    }
    arr.push([
      t.id,
      t.name,
      resource,
      s,
      t.type === "milestone" ? s : e,
      null,
      clamp0To100(t.progress),
      t.dependencies?.length ? t.dependencies.join(",") : null,
    ]);
  };

  // Proje + çocukları
  for (const { project: p, tasks } of buckets) {
    const pStart = toDate(p.start);
    const pEnd   = toDate(p.end);

    rows.push([
      p.id,
      p.name,
      p.id,
      pStart,
      pEnd,
      null,
      clamp0To100(p.progress),
      null,
    ]);

    const kids = tasks.slice().sort((a, b) => {
      const as = toDate(a.start).getTime();
      const bs = toDate(b.start).getTime();
      if (as !== bs) return as - bs;
      if (a.type !== b.type) return a.type === "milestone" ? -1 : 1; // aynı gün: milestone öne
      return a.id.localeCompare(b.id);
    });

    for (const t of kids) safePushTaskRow(rows, t, p.id);
  }

  // Orphans
  if (orphans.length) {
    const sortedOrphans = orphans.slice().sort(
      (a, b) => toDate(a.start).getTime() - toDate(b.start).getTime()
    );
    const s0 = toDate(sortedOrphans[0].start);
    const e0 = toDate(sortedOrphans[sortedOrphans.length - 1].end);
    rows.push(["ORPHANS", "Orphans", "ORPHANS", s0, e0, null, 0, null]);

    for (const t of sortedOrphans) safePushTaskRow(rows, t, "ORPHANS");
  }

  return rows;
}
