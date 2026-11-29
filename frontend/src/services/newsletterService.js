import apiClient from './apiClient';

export async function subscribeToNewsletter(email) {
  const response = await apiClient.post('/newsletter/subscribe', { email });

  if (!response.data?.success) {
    throw new Error(response.data?.message || 'Unable to subscribe right now.');
  }

  return response.data;
}
