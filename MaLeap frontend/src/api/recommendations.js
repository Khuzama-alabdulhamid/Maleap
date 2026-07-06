import apiClient from './client';

export const fetchRecommendations = async () => {
  const response = await apiClient.get('/api/recommendations/list/');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchAppliedRecommendations = async () => {
  const response = await apiClient.get('/api/recommendations/applied/');
  return Array.isArray(response.data) ? response.data : [];
};
