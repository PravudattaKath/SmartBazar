import adminApi from "./adminApi";

export const adminAuthService = {
  async login(username, password) {
    const { data } = await adminApi.post("/admin/login/", { username, password });
    return data;
  },
};

export const adminDashboardService = {
  async stats() {
    const { data } = await adminApi.get("/admin/dashboard/");
    return data;
  },
};

export const adminUserService = {
  async list(params = {}) {
    const { data } = await adminApi.get("/admin/users/", { params });
    return data;
  },
  async update(userId, payload) {
    const { data } = await adminApi.patch(`/admin/users/${userId}/`, payload);
    return data;
  },
  async remove(userId) {
    const { data } = await adminApi.delete(`/admin/users/${userId}/`);
    return data;
  },
};

export const adminProductService = {
  async list(params = {}) {
    const { data } = await adminApi.get("/admin/products/", { params });
    return data;
  },
  async create(payload) {
    const { data } = await adminApi.post("/admin/products/", payload);
    return data;
  },
  async update(productId, payload) {
    const { data } = await adminApi.put(`/admin/products/${productId}/`, payload);
    return data;
  },
  async remove(productId) {
    const { data } = await adminApi.delete(`/admin/products/${productId}/`);
    return data;
  },
};

export const adminOrderService = {
  async list(params = {}) {
    const { data } = await adminApi.get("/admin/orders/", { params });
    return data;
  },
  async updateStatus(orderId, status) {
    const { data } = await adminApi.patch(`/admin/orders/${orderId}/`, { status });
    return data;
  },
};

export const adminSalesService = {
  async get(range = "30d") {
    const { data } = await adminApi.get("/admin/sales/", { params: { range } });
    return data;
  },
};

export const adminRecommendationService = {
  async get() {
    const { data } = await adminApi.get("/admin/recommendations/");
    return data;
  },
};
