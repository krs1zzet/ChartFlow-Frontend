import React from "react";
import { ViewMode } from "@rsagiev/gantt-task-react-19";

type ViewSwitcherProps = {
  isChecked: boolean;
  onViewListChange: (checked: boolean) => void;
  onViewModeChange: (viewMode: ViewMode) => void;
  // 👇 yeni
  onToggleFill: () => void;
  isFill: boolean;
};

const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
  onViewModeChange,
  onViewListChange,
  isChecked,
  onToggleFill,
  isFill,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <div className="flex gap-2">
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.QuarterDay)}>Quarter</button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.HalfDay)}>Half</button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Day)}>Day</button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Week)}>Week</button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Month)}>Month</button>
      </div>

      <label className="inline-flex items-center gap-2">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(e) => onViewListChange(e.target.checked)}
        />
        <span>Show Task List</span>
      </label>

      <div className="ml-auto">
        <button
          type="button"
          onClick={onToggleFill}
          className="px-3 py-1 rounded border bg-white hover:bg-slate-50"
        >
          {isFill ? "Exit Fill" : "Fill Screen"}
        </button>
      </div>
    </div>
  );
};

export default ViewSwitcher;
