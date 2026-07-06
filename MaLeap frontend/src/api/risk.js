import apiClient from './client';

export const fetchRiskAssessment = async () => {
  const response = await apiClient.get('/api/risk/assessment/');
  return response.data || {};
};

export const fetchRiskAlerts = async () => {
  const response = await apiClient.get('/api/risk/alerts/');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchRiskPlan = async () => {
  const response = await apiClient.get('/api/risk/plan/');
  return response.data || {};
};
