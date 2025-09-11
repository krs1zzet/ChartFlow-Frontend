import GanttDemo from "../../../../components/gantt/GanttChart";
import FooterNav from "../components/FooterNav";
import { ViewMode } from "@rsagiev/gantt-task-react-19";

export default function StepViz() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="rounded-2xl border bg-white p-6">
          <h2 className="mb-4 text-center text-2xl font-semibold text-slate-800">Visualize</h2>
          <GanttDemo initialViewMode={ViewMode.Day} initialShowList />
        </div>
      </section>
      <FooterNav />
    </>
  );
}
