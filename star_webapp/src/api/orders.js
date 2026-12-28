import { apiToken } from "./auth";

const BASE = "/admin/orders";

export const orderApi = {
    getAll: (params = {}) => apiToken.get(BASE, { params }),

    getById: (id) => apiToken.get(`${BASE}/${id}`),

    create: (body) => apiToken.post(BASE, body),

    update: (id, body) => apiToken.patch(`${BASE}/${id}`, body),

    remove: (id) => apiToken.delete(`${BASE}/${id}`)
};