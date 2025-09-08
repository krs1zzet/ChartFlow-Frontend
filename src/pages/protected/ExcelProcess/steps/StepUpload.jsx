import { Navigate } from "react-router";
import ExcelTableViewer from "../../../../components/ExcelTableViewer";
import ExcelUploadViewer from "../../../../components/ExcelUploadViewer";
import Upload from "../../../../components/Upload";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { STEPS } from "../config/Stepsconfig";



export default function StepUpload() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { sheetId } = useParams();

  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) {
    return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;
  }

  // FooterNav ile aynı base/idx hesabı
  const base = sheetId ? `/excelprocess/${sheetId}` : `/excelprocess/new`;
  const idx = STEPS.findIndex((s) => pathname.startsWith(`${base}/${s.path}`));
  const nextStep = idx >= 0 && idx < STEPS.length - 1 ? STEPS[idx + 1].path : null;

  const handleSuccess = (res) => {
    console.log("Ingest OK:", res);
    // IngestResultDTO -> { workbookId, fileName, sheetCount, cellCount }
    const wid = res?.workbookId ?? res?.id ?? sheetId;

    // yeni oluşturulduysa base'i workbookId ile güncelle
    const nextBase = wid ? `/excelprocess/${wid}` : base;

    // bir sonraki adıma git (örn. describe)
    const target = nextStep ? `${nextBase}/${nextStep}` : nextBase;
    navigate(target, { replace: true });
  };

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-center text-2xl font-semibold text-slate-800 mb-2">Upload Data</h2>
          <Upload
            ownerId={user.id}
            role="OWNER"
            onSuccess={handleSuccess}
            onError={(err) => console.error("Ingest ERR:", err)}
          />
        </div>
      </section>
      <FooterNav />
    </>
  );
}
