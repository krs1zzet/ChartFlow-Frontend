import { GANTT_ENDPOINTS } from "../utils/apiEndpoints";
import api from "./api";

export type BackendGanttItem = {
    id: string;
    name: string;
    start: string;        // ISO (UTC) string
    end: string;          // ISO (UTC) string
    progress: number;     // 0..100
    type: "task" | "project" | "milestone";
    dependencies: string[] | null;
    projectId: string | null;
  };
  
  const ganttService = {
    getGanttData: async (workbookId: string | number): Promise<BackendGanttItem[]> => {
      const url = GANTT_ENDPOINTS.GET_GANTT_DATA_BY_WORKBOOK_ID(workbookId);
      const { data } = await api.get<BackendGanttItem[]>(url);
      return data; // <-- veriyi gerçekten döndür
    },
  };
  
  export default ganttService;