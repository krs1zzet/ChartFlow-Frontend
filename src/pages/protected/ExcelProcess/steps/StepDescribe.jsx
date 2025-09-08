import ExcelTableViewer from "../../../../components/ExcelTableViewer";
import FooterNav from "../components/FooterNav";

export default function StepDescribe() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className=" flex flex-col justify-center items-center space-y-8 rounded-2xl border bg-white p-12 pb-24">
          <h2 className="text-center text-2xl font-semibold text-slate-800 mb-2">
            Check & Describe Data
          </h2>
          <ExcelTableViewer />
        </div>
      </section>
      <FooterNav />
    </>
  );
}
