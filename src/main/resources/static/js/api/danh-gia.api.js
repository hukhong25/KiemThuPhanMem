import { request } from '../core/http.js';

/**
 * Endpoint: /danh_gia (DanhGiaCotroller)
 * - POST   /danh_gia
 * - GET    /danh_gia
 * - GET    /danh_gia/{maSach}
 * - DELETE /danh_gia/{maDanhGia}
 */
export const DanhGiaAPI = {
    create: ({ maSach, soSao, binhLuan }) =>
        request('/danh_gia', {
            method: 'POST',
            body: { maSach: Number(maSach), soSao: Number(soSao), binhLuan },
        }),

    getAll: () => request('/danh_gia'),

    getByBook: (maSach) => request(`/danh_gia/${encodeURIComponent(maSach)}`),

    remove: (maDanhGia) =>
        request(`/danh_gia/${encodeURIComponent(maDanhGia)}`, { method: 'DELETE' }),
};
