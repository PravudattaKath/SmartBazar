import axios from "axios";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const access = localStorage.getItem("sb_access_token");
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("sb_refresh_token");
      if (!refresh) return Promise.reject(error);

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${BASE_URL}/auth/refresh/`, { refresh })
            .then((res) => res.data.tokens)
            .finally(() => (refreshPromise = null));
        }
        const tokens = await refreshPromise;
        localStorage.setItem("sb_access_token", tokens.access);
        localStorage.setItem("sb_refresh_token", tokens.refresh);
        original.headers.Authorization = `Bearer ${tokens.access}`;
        return api(original);
      } catch (refreshError) {
        localStorage.removeItem("sb_access_token");
        localStorage.removeItem("sb_refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
