// src/components/gantt/ViewSwitcher.tsx
import React from "react";
import { ViewMode } from "@rsagiev/gantt-task-react-19";

type ViewSwitcherProps = {
  isChecked: boolean;
  onViewListChange: (checked: boolean) => void;
  onViewModeChange: (viewMode: ViewMode) => void; // <-- ViewMode bekle
};

const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
  onViewModeChange,
  onViewListChange,
  isChecked,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="flex gap-2">
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.QuarterDay)}>
          Quarter
        </button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.HalfDay)}>
          Half
        </button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Day)}>
          Day
        </button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Week)}>
          Week
        </button>
        <button className="px-3 py-1 rounded border" onClick={() => onViewModeChange(ViewMode.Month)}>
          Month
        </button>
      </div>

      <label className="ml-3 inline-flex items-center gap-2">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(e) => onViewListChange(e.target.checked)}
        />
        <span>Show Task List</span>
      </label>
    </div>
  );
};

export default ViewSwitcher;
