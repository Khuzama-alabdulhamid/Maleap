import apiClient from './client';

export const fetchUserSettings = async () => {
  const response = await apiClient.get('/api/settings/');
  return response.data || {};
};

export const updateUserSettings = async (payload) => {
  const response = await apiClient.post('/api/settings/', payload);
  return response.data || {};
};

export const fetchUserProfile = async () => {
  const response = await apiClient.get('/api/settings/profile/');
  return response.data || {};
};

export const updateUserProfile = async (payload) => {
  const response = await apiClient.post('/api/settings/profile/', payload);
  return response.data || {};
};
