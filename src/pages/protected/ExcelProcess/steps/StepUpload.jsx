import ExcelTableViewer from "../../../../components/ExcelTableViewer";
import ExcelUploadViewer from "../../../../components/ExcelUploadViewer";
import Upload from "../../../../components/Upload";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";


export default function StepUpload() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();

  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) {
    return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;
  }
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-center text-2xl font-semibold text-slate-800 mb-2">Upload Data</h2>
          <Upload
            ownerId={user.id}         // 👈 OWNER buradan
            role="OWNER"
            onSuccess={(res) => {
              console.log("Ingest OK:", res);
              // istersen burada navigate('/sheets') yap
              // navigate('/app/sheets');
            }}
            onError={(err) => console.error("Ingest ERR:", err)}
          />
        </div>
      </section>
      <FooterNav />
    </>
  );
}
