// src/components/Stepper.jsx
import { NavLink, useLocation, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";

export default function Stepper() {
  const { sheetId } = useParams();
  const { pathname } = useLocation();

  const hasWorkbook = !!sheetId;
  const baseUrl = hasWorkbook ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const firstStepPath = STEPS[0]?.path;

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => pathname.startsWith(`${baseUrl}/${s.path}`))
  );

  const isDisabledStep = (s) => !hasWorkbook && s.path !== firstStepPath;

  return (
    <nav aria-label="Excel process steps" className="mx-auto max-w-5xl px-4 sm:px-6 py-4">
      {/* MOBILE: 4 kolon, basit segment */}
      <ul className="grid grid-cols-4 gap-2 md:hidden">
        {STEPS.map((s, i) => {
          const disabled = isDisabledStep(s);
          const to = `${baseUrl}/${s.path}`;
          const active = i === currentIdx;

          const content = (
            <div
              className={[
                "w-full inline-flex items-center gap-2 rounded-md border px-3 py-2",
                active
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : disabled
                  ? "bg-slate-100 border-slate-200 text-slate-400 pointer-events-none"
                  : "bg-white border-slate-200 text-slate-700",
              ].join(" ")}
            >
              <Badge n={i + 1} active={active} disabled={disabled} />
              <span className="truncate text-[12px]">{s.label}</span>
            </div>
          );

          return (
            <li key={s.key}>
              {disabled ? (
                <div aria-disabled tabIndex={-1} title="Önce dosya yüklemelisin">
                  {content}
                </div>
              ) : (
                <NavLink to={to}>{content}</NavLink>
              )}
            </li>
          );
        })}
      </ul>

      {/* DESKTOP/TABLET: düz segmentler, gap'li flex */}
      <div className="hidden md:flex w-full gap-2">
        {STEPS.map((s, i) => {
          const disabled = isDisabledStep(s);
          const to = `${baseUrl}/${s.path}`;

          if (disabled) {
            return (
              <div
                key={s.key}
                aria-disabled
                tabIndex={-1}
                title="Önce dosya yüklemelisin"
                className="flex-1 h-12 pl-3 pr-4 flex items-center gap-2 rounded-md border bg-slate-100 text-slate-400 border-slate-200"
              >
                <span className="h-7 w-7 rounded-full flex items-center justify-center text-sm font-semibold bg-white border border-slate-200">
                  {i + 1}
                </span>
                <span className="truncate">{s.label}</span>
              </div>
            );
          }

          return (
            <NavLink
              key={s.key}
              to={to}
              className={({ isActive }) =>
                [
                  "flex-1 h-12 pl-3 pr-4 flex items-center gap-2 rounded-md border",
                  isActive
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200",
                ].join(" ")
              }
            >
              <span className="h-7 w-7 rounded-full flex items-center justify-center text-sm font-semibold border bg-white/90 border-slate-200">
                {i + 1}
              </span>
              <span className="truncate">{s.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

function Badge({ n, active, disabled }) {
  return (
    <span
      className={[
        "rounded-full flex items-center justify-center font-semibold border",
        "h-6 w-6 text-[11px]",
        active
          ? "bg-white text-indigo-700 border-white/70"
          : disabled
          ? "bg-white text-slate-400 border-slate-200"
          : "bg-white text-slate-600 border-slate-200",
      ].join(" ")}
    >
      {n}
    </span>
  );
}
