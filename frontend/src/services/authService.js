import api from "./api";

export const authService = {
  async register(payload) {
    const { data } = await api.post("/auth/register/", payload);
    return data;
  },
  async login(email, password) {
    const { data } = await api.post("/auth/login/", { email, password });
    return data;
  },
  async me() {
    const { data } = await api.get("/auth/me/");
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.patch("/auth/me/", payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.post("/auth/change-password/", payload);
    return data;
  },
  async forgotPassword(email) {
    const { data } = await api.post("/auth/forgot-password/", { email });
    return data;
  },
  async resetPassword(token, newPassword) {
    const { data } = await api.post("/auth/reset-password/", { token, new_password: newPassword });
    return data;
  },
};
