import { useLocation, useNavigate, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";

export default function FooterNav({ canNext = true }) {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { sheetId } = useParams();

  const base = sheetId ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const idx = STEPS.findIndex((s) => pathname.startsWith(`${base}/${s.path}`));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 flex justify-between">
      <button
        onClick={() => idx > 0 && nav(`${base}/${STEPS[idx - 1].path}`)}
        disabled={idx === 0}
        className="px-4 py-2 rounded-md border bg-white disabled:opacity-50"
      >
        Back
      </button>

      <button
        onClick={() => idx < STEPS.length - 1 && canNext && nav(`${base}/${STEPS[idx + 1].path}`)}
        disabled={!canNext || idx === STEPS.length - 1}
        className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-50"
      >
        Proceed →
      </button>
    </div>
  );
}
