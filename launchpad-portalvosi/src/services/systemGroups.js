import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3020";

const api = axios.create({
  baseURL: API_URL,
});

export async function getSystemGroups() {
  const response = await api.get('/system-groups');
  return response.data;
}

export async function createSystemGroup(formData) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.post('/system-groups', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function updateSystemGroup(groupId, formData) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.patch(`/system-groups/${groupId}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function deleteSystemGroup(groupId) {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    throw new Error('Not authenticated. Please login again.');
  }

  const response = await api.delete(`/system-groups/${groupId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}