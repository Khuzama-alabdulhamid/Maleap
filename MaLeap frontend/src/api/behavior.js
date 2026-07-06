import apiClient from './client';

export const fetchBehaviorAnalysis = async () => {
  const response = await apiClient.get('/api/behavior/analysis/');
  return response.data || {};
};
