import axios, { type AxiosInstance } from 'axios';
import { auth } from './firebase';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// Auth interceptor — fetches a fresh Firebase ID token before every request.
// getIdToken() returns a cached token and only hits the network when it's
// within 5 minutes of expiry, so this is cheap in the common case.
api.interceptors.request.use(async (config) => {
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized error normalization
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Erro de conexão. Tente novamente.';
    return Promise.reject(new Error(message));
  },
);
