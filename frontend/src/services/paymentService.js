import api from "./api";

export const paymentService = {
  async initiate(method, amount) {
    const { data } = await api.post("/payments/initiate/", { method, amount });
    return data;
  },
  async confirm(paymentId, payload) {
    const { data } = await api.post("/payments/confirm/", { payment_id: paymentId, ...payload });
    return data;
  },
};
