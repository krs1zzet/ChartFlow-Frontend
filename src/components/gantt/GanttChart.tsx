

// src/components/gantt/GanttDemo.tsx
// src/components/gantt/GanttDemo.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Gantt, Task, ViewMode } from "@rsagiev/gantt-task-react-19";
import ViewSwitcher from "./ViewSwitcher";
import "@rsagiev/gantt-task-react-19/dist/index.css";
import ganttService from "../../services/ganttService";
import { mapBackendToTasks } from "./mapper";
import { getStartEndDateForProject } from "./Helpers";

export type GanttDemoProps = {
  workbookId?: string | number;
  initialViewMode?: ViewMode;
  initialShowList?: boolean;
  tasksProp?: Task[];
  height?: number;
  captureRef?: React.Ref<HTMLDivElement>;
  onReady?: (ready: boolean) => void;
  onTasks?: (tasks: Task[]) => void;  // <— YENİ
};



const GanttDemo: React.FC<GanttDemoProps> = ({
  workbookId,
  initialViewMode = ViewMode.Day,
  initialShowList = true,
  tasksProp,
  height,
  captureRef,
  onReady,
  onTasks,   // <-- props’tan alıyoruz

}) => {
  const [view, setView] = useState<ViewMode>(initialViewMode);
  const [tasks, setTasks] = useState<Task[]>(tasksProp ?? []);
  const [showList, setShowList] = useState<boolean>(initialShowList);
  const [loading, setLoading] = useState<boolean>(!tasksProp && !!workbookId);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    onTasks?.(tasks);
  }, [tasks, onTasks]);

  // --- captureRef normalize + useCallback ile stabilize et
  const innerDivRef = useRef<HTMLDivElement>(null);
  const setCaptureNode = useCallback((node: HTMLDivElement | null) => {
    innerDivRef.current = node;

    if (!captureRef) return;
    if (typeof captureRef === "function") {
      captureRef(node);
    } else if (typeof captureRef === "object") {
      try {
        (captureRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      } catch {
        /* no-op */
      }
    }
  }, [captureRef]);

  
  // --- veri fetch
  useEffect(() => {
    if (tasksProp || !workbookId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const raw = await ganttService.getGanttData(workbookId);
        if (cancelled) return;
        const mapped = mapBackendToTasks(raw);
        setTasks(dedupeById(mapped));
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Gantt verisi alınamadı.");
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [workbookId, tasksProp]);

  // --- onReady sadece değişince çağrılsın
  const prevReadyRef = useRef<boolean | null>(null);
  useEffect(() => {
    const isReady = !loading && !error && (tasksProp ? tasksProp.length > 0 : tasks.length > 0);
    if (prevReadyRef.current !== isReady) {
      prevReadyRef.current = isReady;
      onReady?.(isReady);
    }
  }, [loading, error, tasks, tasksProp, onReady]);

  // --- kolon genişliği
  const columnWidth = useMemo(() => {
    switch (view) {
      case ViewMode.Year:  return 350;
      case ViewMode.Month: return 300;
      case ViewMode.Week:  return 250;
      default:             return 60; // Day/Half/Quarter
    }
  }, [view]);
  

  // --- handlers
  const handleTaskChange = (task: Task) => {
    let next = tasks.map((t) => (t.id === task.id ? task : t));
    if (task.project) {
      const [start, end] = getStartEndDateForProject(next, task.project);
      const idx = next.findIndex((t) => t.id === task.project);
      if (idx !== -1) {
        const project = next[idx];
        if (project.start.getTime() !== start.getTime() || project.end.getTime() !== end.getTime()) {
          next[idx] = { ...project, start, end };
        }
      }
    }
    setTasks(dedupeById(next));
  };
  
  const handleTaskDelete = (task: Task) => {
    const conf = window.confirm(`"${task.name}" silinsin mi?`);
    if (conf) setTasks((prev) => prev.filter((t) => t.id !== task.id));
    return conf;
  };
  const handleProgressChange = (task: Task) => {
    setTasks((prev) => dedupeById(prev.map((t) => (t.id === task.id ? task : t))));
  };
  const handleDblClick = (task: Task) => { alert("On Double Click event Id : " + task.id); };
    const handleSelect = (_task: Task, _isSelected: boolean) => {};
  const handleExpanderClick = (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (error)   return <div className="p-4 text-red-600">Hata: {error}</div>;

  return (
    <div className="w-full">
      <ViewSwitcher
        onViewModeChange={setView}         // direkt ViewMode
        onViewListChange={setShowList}
        isChecked={showList}
      />
      <div className="space-y-6">
        <div ref={setCaptureNode}>
          <h3 className="font-semibold mb-2">Gantt</h3>
          <Gantt
            key={`g-${view}-${showList ? "list" : "nol"}`} // remount = yeniden ölç
            tasks={tasks}
            viewMode={view}
            onDateChange={handleTaskChange}
            onDelete={handleTaskDelete}
            onProgressChange={handleProgressChange}
            onDoubleClick={handleDblClick}
            onSelect={handleSelect}
            onExpanderClick={handleExpanderClick}
            listCellWidth={showList ? "120px" : ""} // string; "" = gizle
            ganttHeight={height ?? 1000}
            columnWidth={columnWidth}
          />
        </div>
      </div>
    </div>
  );
};

export default GanttDemo;

function dedupeById(arr: Task[]): Task[] {
  return Array.from(new Map(arr.map((t) => [t.id, t])).values());
}
