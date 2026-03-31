import apiClient from "./client";
import { GenerateReportParams, GetStockListParams } from "./type";

export const generateReport = async (params: GenerateReportParams) => {
  const response = await apiClient.post("/report/core-summary", params);
  return response.data;
};
export const generateDeepResearchReport = async (
  params: GenerateReportParams,
) => {
  const response = await apiClient.post("/report/deep-research", params);
  return response.data;
};

export const getStockList = async (params: GetStockListParams) => {
  const response = await apiClient.get("/stock/search", { params });
  return response.data;
};

export const getCoreSummaryReport = async (report_id: string) => {
  const response = await apiClient.get(`/report/core-summary/${report_id}`);
  return response.data;
};
export const getDeepResearchReport = async (report_id: string) => {
  const response = await apiClient.get(`/report/deep-research/${report_id}`);
  return response.data;
};
/** *
 * 上传报告PDF（异步）
 * @param formData FormData格式的文件数据
 * @returns 任务ID (task_id)
 */
export const uploadReportPdf = async (formData: FormData) => {
  const response = await apiClient.post(`/report/download`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    timeout: 60000,
  });
  return response.data?.data;
};

/** *
 * 查询报告上传任务状态
 * @param taskId 任务ID
 * @returns 任务状态信息，包含 status 和 download_url（成功时）
 */
export const getReportDownloadStatus = async (taskId: string) => {
  const response = await apiClient.get(`/report/download/status/${taskId}`);
  return response.data?.data;
};
