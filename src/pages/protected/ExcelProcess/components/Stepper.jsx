import { NavLink, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";

export default function Stepper() {
  const { sheetId } = useParams();
  const hasWorkbook = !!sheetId;

  const baseUrl = hasWorkbook ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const firstStepPath = STEPS[0]?.path;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 flex gap-3">
      {STEPS.map((s, i) => {
        const isDisabled = !hasWorkbook && s.path !== firstStepPath;
        const to = `${baseUrl}/${s.path}`;

        const baseClasses =
          "relative flex-1 h-12 rounded-md pl-12 pr-6 flex items-center font-medium select-none " +
          "after:content-[''] after:absolute after:-right-3 after:top-0 after:h-12 after:w-6 after:skew-x-[-20deg] after:rounded-r-md";

        const enabledClasses =
          "bg-white text-slate-600 border border-slate-200 after:bg-white hover:bg-slate-50";

        const activeClasses = "bg-indigo-600 text-white after:bg-indigo-600";

        const disabledClasses =
          "bg-slate-100 text-slate-400 border border-slate-200 after:bg-slate-100 pointer-events-none";

        if (isDisabled) {
          return (
            <div
              key={s.key}
              aria-disabled
              tabIndex={-1}
              className={[baseClasses, disabledClasses].join(" ")}
              title="Önce dosya yüklemelisin"
            >
              <span className="absolute left-3 h-7 w-7 rounded-full flex items-center justify-center font-semibold text-sm bg-white/40 border border-white/60">
                {i + 1}
              </span>
              {s.label}
            </div>
          );
        }

        return (
          <NavLink
            key={s.key}
            to={to}
            className={({ isActive }) =>
              [baseClasses, isActive ? activeClasses : enabledClasses].join(" ")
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
