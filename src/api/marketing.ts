import apiClient from './client';
import { GenerateReportParams, GetStockListParams } from './type';

export const generateMarketingOpportunityReport = async (params: GenerateReportParams) => {
  const response = await apiClient.post('/marketing-opportunity', params);
  return response.data;
};
export const getMarketingOpportunityReport = async (analysis_id: string) => {
  const response = await apiClient.get(`/marketing-opportunity/${analysis_id}`);
  return response.data;
};