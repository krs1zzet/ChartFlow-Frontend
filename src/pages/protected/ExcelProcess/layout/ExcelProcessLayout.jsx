import { Outlet } from "react-router-dom";
import Stepper from "../components/Stepper";

export default function ExcelProcessLayout() {
  // Üstte sticky stepper + aydınlık tema arka plan
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sticky top-0 z-40 bg-slate-50/90 backdrop-blur border-b border-slate-200">
        <Stepper mobileMode="fit"/>
      </div>
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
