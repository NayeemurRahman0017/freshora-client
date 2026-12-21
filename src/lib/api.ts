import axios from 'axios';

export const TOKEN_KEY = 'gb_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turn any thrown value into a message that is safe to show the user. */
export function errMsg(e: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(e)) {
    const error = e as import('axios').AxiosError;
    if (error.response?.data && typeof error.response.data === 'object' && 'message' in error.response.data)
      return String((error.response.data as { message: unknown }).message);
    if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  }
  return fallback;
}