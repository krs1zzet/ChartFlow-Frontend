// src/components/gantt/GanttDemo.tsx
import React, { useMemo, useState } from "react";
import { Gantt, Task, ViewMode } from "@rsagiev/gantt-task-react-19";
import ViewSwitcher from "./ViewSwitcher";
import { initTasks, getStartEndDateForProject } from "./Helpers";
import "@rsagiev/gantt-task-react-19/dist/index.css";

export type GanttDemoProps = {
  initialViewMode?: ViewMode;
  initialShowList?: boolean;
  tasksProp?: Task[]; // dışarıdan task vermek istersen
  height?: number;    // sabit yükseklik istiyorsan
};

const GanttDemo: React.FC<GanttDemoProps> = ({
  initialViewMode = ViewMode.Day,
  initialShowList = true,
  tasksProp,
  height,
}) => {
  const [view, setView] = useState<ViewMode>(initialViewMode);
  const [tasks, setTasks] = useState<Task[]>(() => tasksProp ?? initTasks());
  const [showList, setShowList] = useState<boolean>(initialShowList);

  // ViewMode'a göre kolon genişliği
  const columnWidth = useMemo(() => {
    switch (view) {
      case ViewMode.Month:
        return 300;
      case ViewMode.Week:
        return 250;
      default:
        return 60;
    }
  }, [view]);

  const handleTaskChange = (task: Task) => {
    let newTasks = tasks.map((t) => (t.id === task.id ? task : t));

    if (task.project) {
      const [start, end] = getStartEndDateForProject(newTasks, task.project);
      const idx = newTasks.findIndex((t) => t.id === task.project);
      if (idx !== -1) {
        const project = newTasks[idx];
        if (project.start.getTime() !== start.getTime() || project.end.getTime() !== end.getTime()) {
          newTasks[idx] = { ...project, start, end };
        }
      }
    }
    setTasks(newTasks);
  };

  const handleTaskDelete = (task: Task) => {
    const conf = window.confirm(`Are you sure about ${task.name}?`);
    if (conf) setTasks((prev) => prev.filter((t) => t.id !== task.id));
    return conf;
  };

  const handleProgressChange = (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  const handleDblClick = (task: Task) => {
    alert("On Double Click event Id: " + task.id);
  };

  const handleSelect = (task: Task, isSelected: boolean) => {
    // console.log(`${task.name} ${isSelected ? "selected" : "unselected"}`);
  };

  const handleExpanderClick = (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  return (
    <div className="w-full">
      <ViewSwitcher
        onViewModeChange={setView}
        onViewListChange={setShowList}
        isChecked={showList}
      />

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2">Gantt (Auto Height)</h3>
          <Gantt
            tasks={tasks}
            viewMode={view}
            onDateChange={handleTaskChange}
            onDelete={handleTaskDelete}
            onProgressChange={handleProgressChange}
            onDoubleClick={handleDblClick}
            onSelect={handleSelect}
            onExpanderClick={handleExpanderClick}
            listCellWidth={showList ? "155px" : ""}   // <— boş string = gizli
            columnWidth={columnWidth}                        
          />
        </div>

        <div>
          <h3 className="font-semibold mb-2">Gantt (Fixed Height)</h3>
          <Gantt
            tasks={tasks}
            viewMode={view}
            onDateChange={handleTaskChange}
            onDelete={handleTaskDelete}
            onProgressChange={handleProgressChange}
            onDoubleClick={handleDblClick}
            onSelect={handleSelect}
            onExpanderClick={handleExpanderClick}
            listCellWidth={showList ? "155px" : ""}   // <— boş string = gizli
            ganttHeight={height ?? 300}
            columnWidth={columnWidth}
          />
        </div>
      </div>
    </div>
  );
};

export default GanttDemo;
