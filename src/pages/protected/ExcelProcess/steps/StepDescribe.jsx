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
          <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 open:bg-slate-100">
  <summary className="cursor-pointer select-none text-sm font-medium text-slate-700">💡 Hints</summary>
  <div className="mt-2 space-y-2 text-sm text-slate-600">
    <p>Veriyi kontrol et, gerekli düzenlemeleri yap ve açıklamaları ekle.</p>
    <p><strong>Save/Submit</strong> ile kaydettiğinde değişiklikler workbook’a işlenir ve sonraki adıma geçebilirsin.</p>
    <p>Kolon adları ve tarih formatlarını (YYYY-MM-DD) doğru kullan; Gantt üretimi bu alanlara dayanır.</p>
  </div>
</details>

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

         
        </div>
      </section>

      {/* FooterNav bağımsız çalışıyorsa bırak; 
          eğer Next tuşunu buradan kontrol etmek istersen FooterNav'a prop ekleyebilirsin. */}
    </>
  );
}
