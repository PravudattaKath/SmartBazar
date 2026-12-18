import axios from "axios";
import { BASE_URL } from "../../services/api";

const adminApi = axios.create({ baseURL: BASE_URL });

adminApi.interceptors.request.use((config) => {
  const access = localStorage.getItem("sb_admin_access_token");
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

let refreshPromise = null;

adminApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("sb_admin_refresh_token");
      if (!refresh) return Promise.reject(error);
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${BASE_URL}/auth/refresh/`, { refresh })
            .then((res) => res.data.tokens)
            .finally(() => (refreshPromise = null));
        }
        const tokens = await refreshPromise;
        localStorage.setItem("sb_admin_access_token", tokens.access);
        localStorage.setItem("sb_admin_refresh_token", tokens.refresh);
        original.headers.Authorization = `Bearer ${tokens.access}`;
        return adminApi(original);
      } catch (refreshError) {
        localStorage.removeItem("sb_admin_access_token");
        localStorage.removeItem("sb_admin_refresh_token");
        window.location.href = "/admin/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default adminApi;
