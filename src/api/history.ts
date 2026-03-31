import apiClient from './client';
import type { GetHistoryListParams } from './type';

export const getHistoryList = async (params: GetHistoryListParams) => {
  const response = await apiClient.get('/history-records', { params });
  return response.data;
};