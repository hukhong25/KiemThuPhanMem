import { request } from '../core/http.js';

/**
 * Endpoint: /giam-gia (GiamGiaController)
 * - GET    /giam-gia
 * - GET    /giam-gia/{id}
 * - POST   /giam-gia
 * - PUT    /giam-gia/{id}
 * - DELETE /giam-gia/{id}
 */
export const GiamGiaAPI = {
    getAll: () => request('/giam-gia'),
    getById: (id) => request(`/giam-gia/${encodeURIComponent(id)}`),
    create: (payload) => request('/giam-gia', { method: 'POST', body: payload }),
    update: (id, payload) =>
        request(`/giam-gia/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
    remove: (id) =>
        request(`/giam-gia/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
