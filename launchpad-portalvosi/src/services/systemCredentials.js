import api from './auth';

function requireToken() {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }
  return token;
}

export async function getSystemCredentials(systemId) {
  requireToken();
  const response = await api.get(`/system-details/${systemId}/credentials`);
  return response.data;
}

export async function createSystemCredential(systemId, payload) {
  requireToken();
  const response = await api.post(`/system-details/${systemId}/credentials`, payload);
  return response.data;
}

export async function updateSystemCredential(systemId, credentialId, payload) {
  requireToken();
  const response = await api.patch(`/system-details/${systemId}/credentials/${credentialId}`, payload);
  return response.data;
}

export async function deleteSystemCredential(systemId, credentialId) {
  requireToken();
  const response = await api.delete(`/system-details/${systemId}/credentials/${credentialId}`);
  return response.data;
}