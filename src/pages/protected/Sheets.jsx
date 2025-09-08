import excelSheetsService from "../../services/excelSheetService";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";
import { STEPS } from "./ExcelProcess/config/Stepsconfig";
import { useEffect, useState, useMemo } from "react";


export default function Sheets() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !user?.id) {
      setErr("Kullanıcı bulunamadı veya oturum yok.");
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setErr("");

    excelSheetsService
      .getAllSheetsByUserId(user.id)
      .then((data) => {
        if (!alive) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.content)
          ? data.content
          : [];
        setSheets(list);
      })
      .catch((e) => {
        if (!alive) return;
        const msg =
          e?.response?.data?.message ||
          e?.response?.data?.detail ||
          e.message ||
          "Yükleme hatası";
        setErr(msg);
      })
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [authLoading, isAuthenticated, user?.id]);

  const describePath = useMemo(() => STEPS?.[1]?.path || "describe", []);

  // öğeye tıklayınca describe adımına git
  const goDescribe = (workbookId) => {
    navigate(`/excelprocess/${workbookId}/${describePath}`);
  };

  // sil
  const handleDelete = async (e, sheetId) => {
    e.stopPropagation(); // satır click'ini iptal et
    if (!sheetId) return;
    const ok = window.confirm("Bu workbook'u silmek istediğine emin misin?");
    if (!ok) return;

    // optimistik kaldır
    setDeletingId(sheetId);
    const prev = sheets;
    setSheets((cur) => cur.filter((x) => x.id !== sheetId));

    try {
      await excelSheetsService.deleteExcelSheetById(sheetId);
      // success -> prev'e dönmeye gerek yok
    } catch (error) {
      console.error("Silme hatası:", error);
      setErr(error?.response?.data?.message || error.message || "Silme hatası");
      // geri al
      setSheets(prev);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-slate-700 font-medium">Files</div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg px-3 py-1.5 bg-white border">⬛</button>
            <button className="rounded-lg px-3 py-1.5 bg-white border">≣</button>
          </div>
        </div>

        {!!err && (
          <div className="rounded-2xl border bg-white p-4 text-red-600 mb-4">
            {err}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border bg-white p-2 animate-pulse">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-slate-100 mb-2" />
            ))}
          </div>
        )}

        {!loading && !err && sheets.length === 0 && (
          <div className="rounded-2xl border bg-white p-6 text-slate-500">
            Henüz dosya yok. <button className="underline">Yeni oluştur</button>
          </div>
        )}

        {!loading && !err && sheets.length > 0 && (
          <div className="rounded-2xl border bg-white p-2">
            <ul className="divide-y">
              {sheets.map((s) => (
                <li
                  key={s.id}
                  onClick={() => goDescribe(s.id)}
                  className="flex items-center gap-3 p-3 min-w-0 cursor-pointer hover:bg-slate-50"
                  title="Düzenlemek için tıkla"
                >
                  <span className="shrink-0">
                    {pickIcon(s.name ?? s.sheetName ?? s.title)}
                  </span>

                  <span className="flex-1 truncate text-slate-700">
                    {s.name ?? s.sheetName ?? s.title ?? `(id: ${s.id})`}
                  </span>

                  {/* Aksiyonlar */}
                  <div className="flex items-center gap-2">
                    {/* düzenle butonu opsiyonel: satır click zaten düzenlemeye gidiyor
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); goDescribe(s.id); }}
                      className="text-sm px-2 py-1 rounded bg-white border hover:bg-slate-50"
                    >
                      Düzenle
                    </button> 
                    */}

                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, s.id)}
                      disabled={deletingId === s.id}
                      className={[
                        "text-sm px-2 py-1 rounded border",
                        deletingId === s.id
                          ? "bg-red-200 text-red-700 cursor-wait"
                          : "bg-white text-red-600 hover:bg-red-50"
                      ].join(" ")}
                      title="Sil"
                    >
                      {deletingId === s.id ? "Siliniyor…" : "Sil"}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); /* diğer işlemler */ }}
                      className="text-sm text-slate-500 hover:text-slate-700 px-2 py-1"
                      title="Diğer"
                    >
                      •••
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}

function pickIcon(name = "") {
  const n = (name || "").toLowerCase();
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(n)) return "🖼️";
  if (/\.(xlsx?|csv)$/.test(n)) return "📊";
  if (/\.(pptx?)$/.test(n))    return "📽️";
  if (/\.(docx?)$/.test(n))    return "📄";
  if (/\.pdf$/.test(n))        return "📕";
  return "📄";
}
