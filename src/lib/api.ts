import axios from 'axios';

// Better Auth sessions travel in httpOnly cookies — every request must include them.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  withCredentials: true,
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
  // Plain Errors (e.g. thrown by the Better Auth client in AuthContext)
  if (e instanceof Error && e.message) return e.message;
  return fallback;
}
