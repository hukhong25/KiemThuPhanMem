import { request } from '../core/http.js';

/**
 * Endpoint: /sach (SachController)
 * - GET    /sach
 * - GET    /sach/{maSach}
 * - GET    /sach/the-loai/{maLoai}
 * - GET    /sach/search?term=...
 * - GET    /sach/suggest?term=...
 * - POST   /sach/request-sach
 * - POST   /sach
 * - PUT    /sach/{maSach}
 * - DELETE /sach/{maSach}
 */
export const SachAPI = {
    getAll: () => request('/sach'),

    getById: (maSach) => request(`/sach/${encodeURIComponent(maSach)}`),

    getByCategory: (maLoai) => request(`/sach/the-loai/${encodeURIComponent(maLoai)}`),

    search: (term) => request(`/sach/search?term=${encodeURIComponent(term)}`),

    suggest: (term) => request(`/sach/suggest?term=${encodeURIComponent(term)}`),

    filterByPrice: ({ minPrice, maxPrice, orderBy, order }) =>
        request('/sach/request-sach', {
            method: 'POST',
            body: {
                minPrice: minPrice !== '' && minPrice !== null && minPrice !== undefined ? Number(minPrice) : null,
                maxPrice: maxPrice !== '' && maxPrice !== null && maxPrice !== undefined ? Number(maxPrice) : null,
                orderBy: orderBy || 'donGia',
                order: order || 'asc',
            },
        }),

    create: (payload) =>
        request('/sach', {
            method: 'POST',
            body: payload,
        }),

    update: (maSach, payload) =>
        request(`/sach/${encodeURIComponent(maSach)}`, {
            method: 'PUT',
            body: payload,
        }),

    remove: (maSach) =>
        request(`/sach/${encodeURIComponent(maSach)}`, {
            method: 'DELETE',
        }),
};
