import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Gantt, Task, ViewMode } from "@rsagiev/gantt-task-react-19";
import ViewSwitcher from "././ViewSwitcher";
import "@rsagiev/gantt-task-react-19/dist/index.css";
import ganttService from "../../../services/ganttService";
import { mapBackendToTasks } from "./mapper";
import { getStartEndDateForProject } from "././Helpers";

export type GanttDemoProps = {
  workbookId?: string | number;
  initialViewMode?: ViewMode;
  initialShowList?: boolean;
  tasksProp?: Task[];
  height?: number;
  captureRef?: React.Ref<HTMLDivElement>;
  onReady?: (ready: boolean) => void;
  onTasks?: (tasks: Task[]) => void;
};

const GanttDemo: React.FC<GanttDemoProps> = ({
  workbookId,
  initialViewMode = ViewMode.Day,
  initialShowList = true,
  tasksProp,
  height,
  captureRef,
  onReady,
  onTasks,
}) => {
  const [view, setView] = useState<ViewMode>(initialViewMode);
  const [tasks, setTasks] = useState<Task[]>(tasksProp ?? []);
  const [showList, setShowList] = useState<boolean>(initialShowList);
  const [loading, setLoading] = useState<boolean>(!tasksProp && !!workbookId);
  const [error, setError] = useState<string>("");

  // ✅ Fill mode (header/footer kapansın; toolbar hep görünür)
  const [isFill, setIsFill] = useState(false);
  const [viewportH, setViewportH] = useState<number>(window.innerHeight);
  const [toolbarH, setToolbarH] = useState<number>(0);

  // dışarı ile task paylaşımı
  useEffect(() => { onTasks?.(tasks); }, [tasks, onTasks]);

  // captureRef normalize
  const wrapperRef = useRef<HTMLDivElement>(null);
  const setCaptureNode = useCallback((node: HTMLDivElement | null) => {
    wrapperRef.current = node ?? null;
    if (!captureRef) return;
    if (typeof captureRef === "function") captureRef(node);
    else if (typeof captureRef === "object") {
      try { (captureRef as React.MutableRefObject<HTMLDivElement | null>).current = node; } catch {}
    }
  }, [captureRef]);

  // toolbar ölçümü
  const toolbarRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const measure = () => {
      setViewportH(window.innerHeight);
      setToolbarH(toolbarRef.current?.offsetHeight ?? 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (toolbarRef.current) ro.observe(toolbarRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // veri fetch
  useEffect(() => {
    if (tasksProp || !workbookId) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      try {
        setLoading(true); setError("");
        const raw = await ganttService.getGanttData(workbookId);
        if (cancelled) return;
        setTasks(mapBackendToTasks(raw));
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Gantt verisi alınamadı.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [workbookId, tasksProp]);

  // onReady
  const prevReadyRef = useRef<boolean | null>(null);
  useEffect(() => {
    const isReady = !loading && !error && (tasksProp ? tasksProp.length > 0 : tasks.length > 0);
    if (prevReadyRef.current !== isReady) { prevReadyRef.current = isReady; onReady?.(isReady); }
  }, [loading, error, tasks, tasksProp, onReady]);

  // columnWidth (kullanmıyorsan kaldırılabilir)
  const columnWidth = useMemo(() => {
    switch (view) { case ViewMode.Year: return 350; case ViewMode.Month: return 300; case ViewMode.Week: return 200; default: return 60; }
  }, [view]);

  // Handlers (aynı)
  const handleTaskChange = useCallback((task: Task) => {
    setTasks(prev => {
      let updated = false;
      const next = prev.map(t => (t.id === task.id ? (updated = true, task) : t));
      if ((task as any).project) {
        const pid = (task as any).project as string;
        const [start, end] = getStartEndDateForProject(next, pid);
        const i = next.findIndex(t => t.id === pid);
        if (i !== -1 && (next[i].start.getTime() !== start.getTime() || next[i].end.getTime() !== end.getTime())) {
          next[i] = { ...next[i], start, end }; updated = true;
        }
      }
      return updated ? [...next] : prev;
    });
  }, []);
  const handleTaskDelete = useCallback((task: Task) => {
    const conf = window.confirm(`"${task.name}" silinsin mi?`);
    if (conf) setTasks(prev => prev.filter(t => t.id !== task.id));
    return conf;
  }, []);
  const handleProgressChange = useCallback((task: Task) => {
    setTasks(prev => prev.map(t => (t.id === task.id ? task : t)));
  }, []);
  const handleDblClick = useCallback((task: Task) => { alert("On Double Click event Id : " + task.id); }, []);
  const handleSelect = useCallback((_task: Task, _isSelected: boolean) => {}, []);
  const handleExpanderClick = useCallback((task: Task) => { setTasks(prev => prev.map(t => (t.id === task.id ? task : t))); }, []);

  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (error) return <div className="p-4 text-red-600">Hata: {error}</div>;

  // 🔸 Fill moddaysak yüksekliği viewport - toolbar
  const ganttHeight = isFill ? Math.max(200, viewportH - toolbarH) : (height ?? 1000);

  return (
    <div className="w-full">
      {/* Toolbar: Fill modda da görünür; ölçmek için ref */}
      <div ref={toolbarRef}>
        <ViewSwitcher
          onViewModeChange={setView}
          onViewListChange={setShowList}
          isChecked={showList}
          onToggleFill={() => setIsFill(v => !v)}   // 👈
          isFill={isFill}                            // 👈
        />
      </div>

      {/* İçerik: Fill açıkken tüm ekranı kaplayan sabit grid; üst satır toolbar’ı kaplamaz */}
      <div
        ref={setCaptureNode}
        className={
          isFill
            ? "fixed inset-0 z-50 bg-white grid grid-rows-[auto,1fr]"
            : "space-y-6"
        }
      >
        {/* Fill modda toolbar’ı üstte tekrar göster (sticky gibi) */}
        {isFill && (
          <div className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-6xl px-2 md:px-4 py-3">
              <ViewSwitcher
                onViewModeChange={setView}
                onViewListChange={setShowList}
                isChecked={showList}
                onToggleFill={() => setIsFill(false)}
                isFill={true}
              />
            </div>
          </div>
        )}

        <div className={isFill ? "min-h-0 overflow-hidden" : ""}>
          {!isFill && <h3 className="font-semibold mb-2">Gantt</h3>}

          <Gantt
            key="gantt"
            tasks={tasks}
            viewMode={view}
            onDateChange={handleTaskChange}
            onDelete={handleTaskDelete}
            onProgressChange={handleProgressChange}
            onDoubleClick={handleDblClick}
            onSelect={handleSelect}
            onExpanderClick={handleExpanderClick}
            listCellWidth={showList ? "120px" : ""}   // "" = listeyi gizle
            ganttHeight={ganttHeight}
            columnWidth={70}
          />
        </div>
      </div>
    </div>
  );
};

export default GanttDemo;
