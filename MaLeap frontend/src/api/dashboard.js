import apiClient from './client';

export const fetchDashboardSummary = async () => {
  const response = await apiClient.get('/api/dashboard/summary/');
  return response.data || {};
};

export const fetchDashboardRecommendations = async () => {
  const response = await apiClient.get('/api/recommendations/list/');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchFinancialHealth = async () => {
  const response = await apiClient.get('/api/dashboard/financial-health/');
  return response.data || {};
};
