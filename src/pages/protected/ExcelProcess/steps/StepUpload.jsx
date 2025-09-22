// src/pages/protected/ExcelProcess/steps/StepUpload.jsx
import Upload from "../../../../components/Upload";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";
import { useEffect, useMemo, useState } from "react";
import excelSheetsService from "../../../../services/excelSheetService";

export default function StepUpload() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { sheetId } = useParams();

  const [existingFileName, setExistingFileName] = useState("");

  // ✅ sheetId varsa backend'den mevcut dosya adını al
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!sheetId) {
        setExistingFileName("");
        return;
      }
      try {
        const sheet = await excelSheetsService.getExcelSheetById(sheetId);
        const raw = sheet?.name ?? "";
        const final = raw && !/\.(xlsx|xls)$/i.test(raw) ? `${raw}.xlsx` : raw;
        if (!cancelled) setExistingFileName(final || "");
      } catch (e) {
        if (!cancelled) setExistingFileName("");
        console.error("[StepUpload] mevcut dosya alınamadı:", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sheetId]);

  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) {
    return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;
  }

  const base = sheetId ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const idx = STEPS.findIndex((s) => pathname.startsWith(`${base}/${s.path}`));
  const nextStep =
    idx >= 0 && idx < STEPS.length - 1 ? STEPS[idx + 1].path : null;

  const handleSuccess = (res) => {
    // IngestResultDTO -> { workbookId, fileName, sheetCount, cellCount }
    const wid = res?.workbookId ?? res?.id ?? sheetId;
    const nextBase = wid ? `/excelprocess/${wid}` : base;
    const target = nextStep ? `${nextBase}/${nextStep}` : nextBase;
    navigate(target, { replace: true });
  };

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        {/* Upload adımında ileri kilitli kalsın */}
        <FooterNav canNext={!!sheetId || !!existingFileName} />

        <div className="flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-center text-2xl font-semibold text-slate-800 mb-2">
            Upload Data
          </h2>
          <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 open:bg-slate-100">
            <summary className="cursor-pointer select-none text-sm font-medium text-slate-700">
              💡 Hints
            </summary>
            <div className="mt-2 space-y-2 text-sm text-slate-600">
              <p>
                Dosyanı sürükleyip bırak veya alandan seç. Yükleme bitince yeni
                bir <em>workbook</em> oluşur.
              </p>
              <p>
                Önceden yüklenmiş bir workbook ile geldiysen üstte dosya adını
                görürsün. <strong>Devam et</strong> ile aynı dosyayla
                ilerleyebilir ya da yeni dosya yükleyebilirsin.
              </p>
              <p>
                .xlsx veya .csv desteklenir. Şablon için{" "}
                <strong>Download Template</strong>’e tıkla.
              </p>
            </div>
          </details>

          {/* ✅ Mevcut dosya bilgisi (yalnızca sheetId varsa ve ad geldiyse göster) */}
          {!!sheetId && !!existingFileName && (
            <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-center">
              <div className="flex flex-row justify-center items-center gap-3">
                {/* basit bir ikon */}
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white border">
                  📄
                </span>
                <div>
                  <div className="text-sm font-medium text-slate-700">
                    Current File
                  </div>
                  <div className="text-sm text-slate-500">
                    {existingFileName}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Upload bileşeni (prop eklemek istersen aşağıdaki satırı aç) */}
          <div className="w-full max-w-3xl">
            <Upload
              ownerId={user.id}
              role="OWNER"
              onSuccess={handleSuccess}
              onError={(err) => console.error("Ingest ERR:", err)}
              // existingFileName={existingFileName} // 🔧 Upload bu props'u destekliyorsa alan içine yazdırabilir
            />
          </div>
        </div>
      </section>
    </>
  );
}
