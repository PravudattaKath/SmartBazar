import api from "./api";

export const cartService = {
  async get() {
    const { data } = await api.get("/cart/");
    return data;
  },
  async add(productId, quantity = 1) {
    const { data } = await api.post("/cart/", { product_id: productId, quantity });
    return data;
  },
  async update(productId, payload) {
    const { data } = await api.put(`/cart/${productId}/`, payload);
    return data;
  },
  async remove(productId) {
    const { data } = await api.delete(`/cart/${productId}/`);
    return data;
  },
};

export const wishlistService = {
  async get() {
    const { data } = await api.get("/wishlist/");
    return data;
  },
  async add(productId) {
    const { data } = await api.post("/wishlist/", { product_id: productId });
    return data;
  },
  async remove(productId) {
    const { data } = await api.delete(`/wishlist/${productId}/`);
    return data;
  },
};

export const orderService = {
  async list() {
    const { data } = await api.get("/orders/");
    return data;
  },
  async detail(id) {
    const { data } = await api.get(`/orders/${id}/`);
    return data;
  },
  async place(payload) {
    const { data } = await api.post("/orders/", payload);
    return data;
  },
};

export const chatbotService = {
  async send(message) {
    const { data } = await api.post("/chat/", { message });
    return data;
  },
};
