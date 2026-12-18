import api from "./api";

export const productService = {
  async list(params = {}) {
    const { data } = await api.get("/products/", { params });
    return data;
  },
  async autocomplete(q) {
    const { data } = await api.get("/products/autocomplete/", { params: { q } });
    return data;
  },
  async detail(id) {
    const { data } = await api.get(`/products/${id}/`);
    return data;
  },
  async categories() {
    const { data } = await api.get("/categories/");
    return data;
  },
};

export const recommendationService = {
  async get(params = {}) {
    const { data } = await api.get("/recommendations/", { params });
    return data;
  },
};
