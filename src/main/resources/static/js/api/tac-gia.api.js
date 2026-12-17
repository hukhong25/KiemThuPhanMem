import { request } from '../core/http.js';

/**
 * Endpoint: /tac-gia (TacGiaController)
 * - GET    /tac-gia
 * - GET    /tac-gia/{id}
 * - POST   /tac-gia
 * - PUT    /tac-gia/{id}
 * - DELETE /tac-gia/{id}
 */
export const TacGiaAPI = {
    getAll: () => request('/tac-gia'),
    getById: (id) => request(`/tac-gia/${encodeURIComponent(id)}`),
    create: ({ tenTG }) =>
        request('/tac-gia', { method: 'POST', body: { tenTG } }),
    update: (id, { tenTG }) =>
        request(`/tac-gia/${encodeURIComponent(id)}`, { method: 'PUT', body: { tenTG } }),
    remove: (id) =>
        request(`/tac-gia/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
