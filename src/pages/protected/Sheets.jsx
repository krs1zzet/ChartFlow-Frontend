import excelSheetsService from "../../services/excelSheetService";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";
import { STEPS } from "./ExcelProcess/config/Stepsconfig";
import { useEffect, useState, useMemo, useRef } from "react";
import DropdownMenu from "../../components/DropDownMenu";


/* ---- yardımcılar ---- */
function dedupeById(arr = []) {
  const map = new Map();
  for (const it of arr) {
    if (!it?.id) continue;
    map.set(it.id, it); // sonuncuyu tut
  }
  return Array.from(map.values());
}

function getExt(name = "") {
  const m = (name || "").match(/(\.[A-Za-z0-9]{1,10})$/);
  return m ? m[1] : "";
}
function stripExt(name = "") {
  return (name || "").replace(/(\.[A-Za-z0-9]{1,10})$/, "");
}
function hasExt(name = "") {
  return /(\.[A-Za-z0-9]{1,10})$/.test(name || "");
}

export default function Sheets() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  const fetchedRef = useRef(false);

useEffect(() => {
  if (authLoading) return;

  if (!isAuthenticated || !user?.id) {
    setSheets([]);
    setErr("Kullanıcı bulunamadı veya oturum yok.");
    setLoading(false);
    return;
  }

  // DEV StrictMode'da çift çağrıyı engelle
  if (fetchedRef.current) return;
  fetchedRef.current = true;

  setLoading(true);
  setErr("");

  excelSheetsService
    .getAllSheetsByUserId(user.id)
    .then((data) => {
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
        ? data.content
        : [];
      setSheets(dedupeById(list)); // varsa sizin dedupe fonksiyonunu kullanın
    })
    .catch((e) => {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.detail ||
        e.message ||
        "Yükleme hatası";
      setErr(msg);
    })
    .finally(() => {
      setLoading(false); // 👈 artık her durumda kapanır
    });
}, [authLoading, isAuthenticated, user?.id]);

  const describePath = useMemo(() => STEPS?.[1]?.path || "describe", []);

  const goDescribe = (workbookId) => {
    navigate(`/excelprocess/${workbookId}/${describePath}`);
  };

  // sil
  const handleDelete = async (sheetId) => {
    if (!sheetId) return;
    const ok = window.confirm("Bu workbook'u silmek istediğine emin misin?");
    if (!ok) return;

    setDeletingId(sheetId);
    const prev = sheets;
    setSheets((cur) => cur.filter((x) => x.id !== sheetId));

    try {
      await excelSheetsService.deleteExcelSheetById(sheetId);
    } catch (error) {
      console.error("Silme hatası:", error);
      setErr(error?.response?.data?.message || error.message || "Silme hatası");
      setSheets(prev); // rollback
    } finally {
      setDeletingId(null);
    }
  };

  // rename
  const renameSheet = async (sheet) => {
    const currentName = sheet.name ?? sheet.sheetName ?? sheet.title ?? "";
    const currentExt = getExt(currentName);
    const currentBase = stripExt(currentName);

    const next = window.prompt("Yeni ad:", currentBase);
    if (next == null) return; // iptal
    const typed = next.trim();
    if (!typed) return;

    const finalName = hasExt(typed) ? typed : typed + currentExt;
    if (finalName === currentName) return;

    const prev = sheets;
    setSheets((cur) =>
      dedupeById(
        cur.map((x) =>
          x.id === sheet.id
            ? { ...x, name: finalName, sheetName: finalName, title: finalName }
            : x
        )
      )
    );

    try {
      await excelSheetsService.updateSheetNameById(sheet.id, finalName);
    } catch (error) {
      console.error("Yeniden adlandırma hatası:", error);
      setErr(
        error?.response?.data?.message ||
          error.message ||
          "Yeniden adlandırma hatası"
      );
      setSheets(prev); // rollback
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-slate-800 font-semibold">Dosyalar</h1>
          <div className="flex items-center gap-2">
            <button className="rounded-lg px-3 py-1.5 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">
              ⬛
            </button>
            <button className="rounded-lg px-3 py-1.5 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">
              ≣
            </button>
          </div>
        </div>

        {!!err && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
            {err}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-3 animate-pulse">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-slate-100 mb-2" />
            ))}
          </div>
        )}

        {!loading && !err && sheets.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">
            Henüz dosya yok.{" "}
            <button className="underline underline-offset-4 hover:text-slate-700">
              Yeni oluştur
            </button>
          </div>
        )}

        {!loading && !err && sheets.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-1">
            <ul className="divide-y divide-slate-200">
              {sheets.map((s) => {
                const displayName =
                  s.name ?? s.sheetName ?? s.title ?? `(id: ${s.id})`;
                return (
                  <li
                    key={`sheet-${s.id}`}
                    onClick={() => goDescribe(s.id)}
                    className="group flex items-center gap-3 p-3 min-w-0 cursor-pointer hover:bg-slate-50 transition"
                    title="Düzenlemek için tıkla"
                  >
                    <span className="shrink-0 text-lg">
                      {pickIcon(displayName)}
                    </span>

                    <span className="flex-1 truncate text-slate-800">
                      {displayName}
                    </span>

                    <DropdownMenu
                      buttonChildren="•••"
                      align="right"
                      disabled={deletingId === s.id}
                      buttonClassName="text-slate-500 hover:text-slate-700 group-hover:visible invisible"
                      items={[
                        {
                          label: "Projeyi yeniden adlandır",
                          icon: "✏️",
                          onClick: () => renameSheet(s),
                        },
                        {
                          label:
                            deletingId === s.id ? "Siliniyor…" : "Projeyi sil",
                          icon: "🗑️",
                          danger: true,
                          onClick: () => handleDelete(s.id),
                        },
                      ]}
                    />
                  </li>
                );
              })}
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
  if (/\.(pptx?)$/.test(n)) return "📽️";
  if (/\.(docx?)$/.test(n)) return "📄";
  if (/\.pdf$/.test(n)) return "📕";
  return "📄";
}
