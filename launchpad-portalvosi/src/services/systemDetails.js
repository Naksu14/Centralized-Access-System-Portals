import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3020";

const api = axios.create({
  baseURL: API_URL,
});

export async function getSystemDetails() {
  const response = await api.get('/system-details');
  return response.data;
}

export async function createSystemDetail(formData) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.post('/system-details', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

export async function updateSystemDetail(systemId, formData) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.patch(`/system-details/${systemId}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

export async function deleteSystemDetail(systemId) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.delete(`/system-details/${systemId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}