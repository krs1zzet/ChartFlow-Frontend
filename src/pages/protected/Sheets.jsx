// src/pages/Sheets.jsx
import { useEffect, useState } from "react";
import excelSheetsService from "../../services/excelSheetService";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";

export default function Sheets() {
  const { loading: authLoading, user, isAuthenticated } = useAuth();
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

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
        const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        setSheets(list);
      })
      .catch((e) => {
        if (!alive) return;
        const msg = e?.response?.data?.message || e?.response?.data?.detail || e.message || "Yükleme hatası";
        setErr(msg);
      })
      .finally(() => alive && setLoading(false));

    return () => { alive = false; };
  }, [authLoading, isAuthenticated, user?.id]);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Sayfa içeriği (ortada sabit genişlik) */}
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        {/* Üst araç çubuğu */}
        <div className="mb-4 flex items-center justify-between">
          <div className="text-slate-700 font-medium">Files</div>
          <div className="flex items-center gap-2">
            
            <button className="rounded-lg px-3 py-1.5 bg-white border">⬛</button>
            <button className="rounded-lg px-3 py-1.5 bg-white border">≣</button>
          </div>
        </div>

        {/* Durumlar */}
        {!!err && (
          <div className="rounded-2xl border bg-white p-4 text-red-600 mb-4">{err}</div>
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

        {/* Liste */}
        {!loading && !err && sheets.length > 0 && (
          <div className="rounded-2xl border bg-white p-2">
            <ul className="divide-y">
              {sheets.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-3 min-w-0">
                  <span className="shrink-0">{pickIcon(s.name ?? s.sheetName ?? s.title)}</span>
                  <span className="flex-1 truncate text-slate-700">
                    {s.name ?? s.sheetName ?? s.title ?? `(id: ${s.id})`}
                  </span>
                  <button className="text-sm text-slate-500 hover:text-slate-700">•••</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}

/* helpers */
function pickIcon(name = "") {
  const n = (name || "").toLowerCase();
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(n)) return "🖼️";
  if (/\.(xlsx?|csv)$/.test(n)) return "📊";
  if (/\.(pptx?)$/.test(n))    return "📽️";
  if (/\.(docx?)$/.test(n))    return "📄";
  if (/\.pdf$/.test(n))        return "📕";
  return "📄";
}
