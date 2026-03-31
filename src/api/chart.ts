import apiClient from './client';
import type { SendChartMessageParams } from './type';

export const getChartDetail = async (id: string) => {
  const response = await apiClient.get(`/qa/conversation/${id}`);
  return response.data;
};

export const getChartList = async (id: string) => {
  const response = await apiClient.get(`/qa/conversation/${id}/messages`);
  return response.data;
};

export const sendChartMessage = async (params: SendChartMessageParams) => {
  const response = await apiClient.post(`/qa/message`, params);
  return response.data;
};