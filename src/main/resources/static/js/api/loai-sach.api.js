import { request } from '../core/http.js';

/**
 * Endpoint: /loai-sach (LoaiSachController)
 * - GET    /loai-sach
 * - GET    /loai-sach/{id}
 * - POST   /loai-sach
 * - PUT    /loai-sach/{id}
 * - DELETE /loai-sach/{id}
 */
export const LoaiSachAPI = {
    getAll: () => request('/loai-sach'),
    getById: (id) => request(`/loai-sach/${encodeURIComponent(id)}`),
    create: ({ tenLoai, moTa }) =>
        request('/loai-sach', { method: 'POST', body: { tenLoai, moTa } }),
    update: (id, { tenLoai, moTa }) =>
        request(`/loai-sach/${encodeURIComponent(id)}`, { method: 'PUT', body: { tenLoai, moTa } }),
    remove: (id) =>
        request(`/loai-sach/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
