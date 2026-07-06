import apiClient from './client';

export const fetchAiPrediction = async () => {
  const response = await apiClient.get('/api/ai_engine/predict/');
  return response.data || {};
};

export const analyzeBehavior = async () => {
  const response = await apiClient.post('/api/ai_engine/analyze-behavior/');
  return response.data || {};
};
