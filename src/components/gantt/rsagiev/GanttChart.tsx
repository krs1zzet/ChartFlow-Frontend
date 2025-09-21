// src/components/gantt/GanttDemo.tsx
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

  // parent'a task'ları sadece değiştiğinde akıt
  useEffect(() => {
    onTasks?.(tasks);
    if (import.meta.env?.DEV) {
      console.debug("[GanttDemo] tasks count:", tasks.length);
    }
  }, [tasks]);

  // captureRef normalize
  const wrapperRef = useRef<HTMLDivElement>(null);
  const setCaptureNode = useCallback(
    (node: HTMLDivElement | null) => {
      wrapperRef.current = node ?? null;
      if (!captureRef) return;
      if (typeof captureRef === "function") captureRef(node);
      else if (typeof captureRef === "object") {
        try {
          (captureRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        } catch {}
      }
    },
    [captureRef]
  );

  // veri fetch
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

        if (import.meta.env?.DEV) {
          console.debug("[GanttDemo] mapped first load:", mapped.length, "tasks");
        }

        setTasks(mapped);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? "Gantt verisi alınamadı.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [workbookId, tasksProp]);

  // onReady sadece değişince
  const prevReadyRef = useRef<boolean | null>(null);
  useEffect(() => {
    const isReady = !loading && !error && (tasksProp ? tasksProp.length > 0 : tasks.length > 0);
    if (prevReadyRef.current !== isReady) {
      prevReadyRef.current = isReady;
      onReady?.(isReady);
      if (import.meta.env?.DEV) console.debug("[GanttDemo] onReady =>", isReady);
    }
  }, [loading, error, tasks, tasksProp, onReady]);

  const ganttKey = "gantt";
  const tasksMemo = useMemo(() => tasks, [tasks]);

  // kolon genişliği optimize
  const columnWidth = useMemo(() => {
    switch (view) {
      case ViewMode.Year: return 350;
      case ViewMode.Month: return 300;
      case ViewMode.Week: return 200;
      default: return 60; // Day/Half/Quarter
    }
  }, [view]);

  // Handlers
  const handleTaskChange = useCallback((task: Task) => {
    setTasks(prev => {
      let updated = false;
      const next = prev.map(t => {
        if (t.id === task.id) {
          updated = true;
          return task;
        }
        return t;
      });

      if ((task as any).project) {
        const pid = (task as any).project as string;
        const [start, end] = getStartEndDateForProject(next, pid);
        const i = next.findIndex(t => t.id === pid);
        if (i !== -1 && (next[i].start.getTime() !== start.getTime() || next[i].end.getTime() !== end.getTime())) {
          next[i] = { ...next[i], start, end };
          updated = true;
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

  const handleDblClick = useCallback((task: Task) => {
    alert("On Double Click event Id : " + task.id);
  }, []);

  const handleSelect = useCallback((_task: Task, _isSelected: boolean) => {}, []);
  const handleExpanderClick = useCallback((task: Task) => {
    setTasks(prev => prev.map(t => (t.id === task.id ? task : t)));
  }, []);

  if (loading) return <div className="p-4">Yükleniyor…</div>;
  if (error) return <div className="p-4 text-red-600">Hata: {error}</div>;

  return (
    <div className="w-full">
      <ViewSwitcher
        onViewModeChange={setView}
        onViewListChange={setShowList}
        isChecked={showList}
      />
      <div className="space-y-6">
        <div ref={setCaptureNode}>
          <h3 className="font-semibold mb-2">Gantt</h3>
          <Gantt
            key={ganttKey}
            tasks={tasksMemo}
            viewMode={view}
            onDateChange={handleTaskChange}
            onDelete={handleTaskDelete}
            onProgressChange={handleProgressChange}
            onDoubleClick={handleDblClick}
            onSelect={handleSelect}
            onExpanderClick={handleExpanderClick}
            listCellWidth={showList ? "160px" : ""} // "" = listeyi gizle
            ganttHeight={height ?? 1000}
            columnWidth={columnWidth}
          />
        </div>
      </div>
    </div>
  );
};

export default GanttDemo;
