import Button from "./Button";
import upload_logo from "../assets/upload_logo.png"
import excelExportService from "../services/excelExportServicel";

const TEMPLATE_WORKBOOK_ID = 152;

export default function Upload() {

  const handleDownloadTemplate = () => {
    excelExportService.downloadWorkbookXlsx(TEMPLATE_WORKBOOK_ID)
    .catch(err => {
      console.error("Template download failed", err);
    })
  }


  return (
    <div className="flex flex-col justify-between items-center space-y-4 bg-gray-100 w-11/12 mx-auto aspect-[3/1] border-2 border-gray-400 border-dashed rounded-lg p-6 ">
      <div className="flex flex-col justify-center items-center space-y-6 mt-10 mb-6">
        <img src={upload_logo} alt="upload_logo"></img>
        <h2> Drag and drop to upload your file or click to choose file</h2>
        <Button onClick={handleDownloadTemplate}>Download Template </Button>
      </div>
      <div className="flex flex-col justify-center items-center space-y-4 pb-6">
        <h3>You can upload .xlsx or .csv files</h3>

      </div>
    </div>
  );
}
