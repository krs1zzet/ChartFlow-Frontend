import { useEffect, useState } from "react";
import ExcelTableEditor from "../../../../components/ExcelTableEditor";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";
import { useParams, useNavigate,useLocation } from "react-router-dom";
import excelSheetsService from "../../../../services/excelSheetService";
import { STEPS } from "../config/Stepsconfig";

export default function StepDescribe() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const { sheetId } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [filename, setFilename] = useState("");

  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) {
    return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;
  }

  const WORKBOOK_ID = Number(sheetId);
  if (!WORKBOOK_ID) {
    return (
      <div className="p-6 text-red-600">
        Geçersiz workbook id.
        <button className="underline ml-2" onClick={() => navigate("/app/sheets")}>
          Geri dön
        </button>
      </div>
    );
  }

  // --- StepUpload'taki ile aynı base/idx/nextStep hesabı ---
  const base = `/excelprocess/${WORKBOOK_ID}`;
  const idx = STEPS.findIndex((s) => pathname.startsWith(`${base}/${s.path}`));
  const nextStep = idx >= 0 && idx < STEPS.length - 1 ? STEPS[idx + 1].path : null;

  const goNext = () => {
    const target = nextStep ? `${base}/${nextStep}` : base;
    navigate(target, { replace: true });
  };

  useEffect(() => {
    (async () => {
      try {
        const sheet = await excelSheetsService.getExcelSheetById(WORKBOOK_ID);
        const raw = sheet?.name ?? "";
        const final = raw && !/\.(xlsx|xls)$/i.test(raw) ? `${raw}.xlsx` : raw;
        setFilename(final || `__EMPTY__`);
      } catch (e) {
        console.error("[StepDescribe] fetch error:", e);
        setFilename("__EMPTY__");
      }
    })();
  }, [WORKBOOK_ID]);

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-center text-2xl font-semibold text-slate-800 mb-2">
            Check & Describe Data
          </h2>

          <div className="w-full max-w-4xl">
            <ExcelTableEditor
              workbookId={WORKBOOK_ID}
              ownerId={user.id}
              role="OWNER"
              filename={filename}
              onPosted={(res) => {
                console.log("Kaydedildi:", res);
                goNext(); // kaydedince otomatik ilerle
              }}
              onError={(err) => {
                console.error("Hata:", err);
              }}
            />
          </div>

          {/* Manuel ilerleme butonu */}
          <div className="w-full max-w-4xl flex justify-end">
            <button
              type="button"
              onClick={goNext}
              className="rounded-full bg-slate-900 text-white px-6 py-2 font-semibold hover:opacity-90 transition"
            >
              Proceed
            </button>
          </div>
        </div>
      </section>

      {/* FooterNav bağımsız çalışıyorsa bırak; 
          eğer Next tuşunu buradan kontrol etmek istersen FooterNav'a prop ekleyebilirsin. */}
      <FooterNav />
    </>
  );
}
