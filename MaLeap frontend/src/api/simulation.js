import apiClient from './client';

export const simulateScenario = async ({ scenarioType, amount, title, description }) => {
  const response = await apiClient.post('/api/simulation/simulate/', {
    scenario_type: scenarioType,
    amount,
    title,
    description,
  });
  return response.data || {};
};

export const fetchSimulationHistory = async () => {
  const response = await apiClient.get('/api/simulation/history/');
  return Array.isArray(response.data) ? response.data : [];
};
