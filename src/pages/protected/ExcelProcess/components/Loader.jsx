import { Outlet, useParams, useLocation } from "react-router-dom";
import { useEffect } from "react";

/**
 * Loader:
 * - Şimdilik sadece Outlet döndürür.
 * - İlerde 'edit' modunda burada BE'den veri çekip context/state'e basabilirsin.
 * - DİKKAT: Stepper burada YOK; Stepper Layout'ta.
 */
export default function Loader({ mode = "create" }) {
  const { sheetId } = useParams();
  const { pathname } = useLocation();
  const isEdit = mode === "edit";

  // Gelecekte yapacağın işlerin yeri (örnek)
  useEffect(() => {
    if (!isEdit) return;
    // TODO:
    // 1) backend'den sheet + cells fetch et (sheetId ile)
    // 2) bir state/context'e yaz
    // 3) hata/404 yönetimi gerekiyorsa Navigate ile yönlendir
    // örn:
    // sheetService.getById(sheetId).then(setSomething).catch(handleError);
  }, [isEdit, sheetId]);

  // Debug için istersen console kullan
  // console.log("[Loader]", { mode, sheetId, pathname });

  return <Outlet />;
}
