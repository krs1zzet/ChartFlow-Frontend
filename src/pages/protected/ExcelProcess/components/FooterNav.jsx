import { useLocation, useNavigate, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";

export default function FooterNav({ canNext = true }) {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { sheetId } = useParams();

  const hasWorkbook = !!sheetId;
  const base = hasWorkbook ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const idx = STEPS.findIndex((s) => pathname.startsWith(`${base}/${s.path}`));

  const isFirst = idx <= 0;
  const isLast = idx === STEPS.length - 1;

  const canGoBack = !isFirst;
  const canGoNext = canNext && hasWorkbook && !isLast;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 flex justify-between">
      <button
        onClick={() => canGoBack && nav(`${base}/${STEPS[idx - 1].path}`)}
        disabled={!canGoBack}
        className="px-4 py-2 rounded-md border bg-white disabled:opacity-50"
      >
        Back
      </button>

      <button
        onClick={() => canGoNext && nav(`${base}/${STEPS[idx + 1].path}`)}
        disabled={!canGoNext}
        className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
        title={hasWorkbook ? undefined : "Önce dosya yüklemelisin"}
      >
        Proceed →
      </button>
    </div>
  );
}
