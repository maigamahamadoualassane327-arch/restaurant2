import axios, { type InternalAxiosRequestConfig } from 'axios';

type RetryConfig = InternalAxiosRequestConfig & { _csrfRetried?: boolean };

const axiosClient = axios.create({
  baseURL: 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Pour ces adresses, une réponse 401 est gérée par la page elle-même
const AUTH_URLS = ['/api/user', '/api/login', '/api/logout'];

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as RetryConfig | undefined;

    // 419 : jeton CSRF périmé -> on en demande un nouveau, puis on réessaie une fois
    if (error.response?.status === 419 && config && !config._csrfRetried) {
      config._csrfRetried = true;
      await axiosClient.get('/sanctum/csrf-cookie');
      return axiosClient(config);
    }

    // 401 : session expirée -> retour à la page de connexion
    const url: string = config?.url ?? '';
    if (
      error.response?.status === 401 &&
      !AUTH_URLS.includes(url) &&
      typeof window !== 'undefined' &&
      window.location.pathname !== '/login'
    ) {
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// Adresse complète d'une image enregistrée par Laravel
export const imageUrl = (path: string) =>
  (axiosClient.defaults.baseURL ?? '').replace(/\/$/, '') + '/storage/' + path;

export default axiosClient;