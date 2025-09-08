import { NavLink, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";

export default function Stepper() {
  const { sheetId } = useParams(); // edit akışında dolu olur
  const baseUrl = sheetId ? `/excelprocess/${sheetId}` : `/excelprocess/new`;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 flex gap-3">
      {STEPS.map((s, i) => {
        const to = `${baseUrl}/${s.path}`;
        return (
          <NavLink
            key={s.key}
            to={to}
            className={({ isActive }) =>
              [
                "relative flex-1 h-12 rounded-md pl-12 pr-6 flex items-center font-medium select-none",
                "after:content-[''] after:absolute after:-right-3 after:top-0 after:h-12 after:w-6 after:skew-x-[-20deg] after:rounded-r-md",
                isActive
                  ? "bg-indigo-600 text-white after:bg-indigo-600"
                  : "bg-white text-slate-600 border border-slate-200 after:bg-white",
              ].join(" ")
            }
          >
            <span className="absolute left-3 h-7 w-7 rounded-full flex items-center justify-center font-semibold text-sm bg-white/20 border border-white/30">
              {i + 1}
            </span>
            {s.label}
          </NavLink>
        );
      })}
    </div>
  );
}
