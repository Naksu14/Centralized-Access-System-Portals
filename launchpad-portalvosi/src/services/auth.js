import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3020";

const api = axios.create({
  baseURL: API_URL,
});

export async function loginAdmin(payload) {
  const response = await api.post('/auth/login', payload);
  return response.data;
}

export function setAuthHeader(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    return;
  }
  delete api.defaults.headers.common.Authorization;
}

export default api;