import { Outlet, useParams, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function Loader({ mode = "create" }) {
  const { sheetId } = useParams();
  const { pathname } = useLocation();
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!isEdit) return;
  }, [isEdit, sheetId]);

  return <Outlet />;
}
