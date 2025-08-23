export default function ExcelUpload() {
  return (
    <>
      <div className="max-w-sm w-full bg-slate-200 border-2 border-dashed border-gray-500 hover:border-blue-500 duration-200 hover:cursor-pointer rounded-lg p-6">
        <div className="flex flex-col justify-center items-center">
          <h2 className="text-xl font-semibold mb-2 text-center">Excel yüklemek için dosyayı sürükle veya tıklayarak dosya seç</h2>

          <p className="text-gray-600">Desteklenen formatlar .xls .xlsx</p>

          <button className="mt-3 bg-white p-2 text-blue-300 text-xs border border-blue-300 rounded-xl">
            Ornek excell indir
          </button>
        </div>
      </div>
    </>
  );
}
