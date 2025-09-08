import ExcelTableEditor from "../../../../components/ExcelTableEditor";
import ExcelTableViewer from "../../../../components/ExcelTableViewer";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";

export default function StepDescribe() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;

  const WORKBOOK_ID = 152; // düzenlenecek workbook (örn. ingest sonrası dönen id)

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
            onPosted={(res) => {
              console.log("Server’e gönderildi:", res);
              // navigate('/next-step') gibi ilerletebilirsin
            }}
            onError={(err) => console.error("Hata:", err)}
          />
          </div>
        </div>
      </section>
      <FooterNav />
    </>
  );
}
