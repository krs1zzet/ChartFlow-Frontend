import { Outlet } from "react-router-dom";
import Stepper from "../components/Stepper";

export default function ExcelProcessLayout() {
  // Tüm adımlar için ortak arka plan + üst progress bar
  return (
    <div className="min-h-screen bg-slate-50">
      <Stepper />
      <Outlet />
    </div>
  );
}
