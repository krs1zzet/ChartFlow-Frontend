import { useEffect, useState } from "react";
import ExcelTableEditor from "../../../../components/ExcelTableEditor";
import { useAuth } from "../../../../context/AuthContext";
import FooterNav from "../components/FooterNav";
import { useParams, useNavigate } from "react-router-dom";
import excelSheetsService from "../../../../services/excelSheetService";

export default function StepDescribe() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const { sheetId } = useParams(); // <-- URL'den al
  const [filename, setFilename] = useState("");
  const navigate = useNavigate();

  if (authLoading) return null;
  if (!isAuthenticated || !user?.id) {
    return <div className="p-6 text-red-600">Oturum bulunamadı.</div>;
  }

  const WORKBOOK_ID = Number(sheetId); // <-- param -> number
  if (!WORKBOOK_ID) {
    return (
      <div className="p-6 text-red-600">
        Geçersiz workbook id.
        <button
          className="underline ml-2"
          onClick={() => navigate("/app/sheets")}
        >
          Geri dön
        </button>
      </div>
    );
  }

  useEffect(() => {
    (async () => {
      try {
        const sheet = await excelSheetsService.getExcelSheetById(WORKBOOK_ID);
        const raw = sheet?.name ?? "";
        const final = raw && !/\.(xlsx|xls)$/i.test(raw) ? `${raw}.xlsx` : raw;
        console.log("[StepDescribe] sheet:", sheet);
        console.log("[StepDescribe] filename decided:", final);
        setFilename(final || `__EMPTY__`); // boşsa bilerek işaretleyelim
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
              workbookId={WORKBOOK_ID} // useParams() ile gelen id
              ownerId={user.id}        // auth context’ten
              role="OWNER"             // sabit veya dinamik
              filename={filename}
              onPosted={(res) => {
                console.log("Kaydedildi:", res);
                // navigate(`/excelprocess/${WORKBOOK_ID}/next-step`);
              }}
              onError={(err) => {
                console.error("Hata:", err);
              }}
            />
          </div>
        </div>
      </section>
      <FooterNav />
    </>
  );
}
