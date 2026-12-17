import { request } from '../core/http.js';

/**
 * Endpoint: /gh (GioHangController)
 * - GET    /gh/GH_of_user
 * - POST   /gh/addGH
 * - PUT    /gh/update-soluong
 * - DELETE /gh/delete-GH/{maSach}
 */
export const GioHangAPI = {
    getMyCart: () => request('/gh/GH_of_user'),

    addItem: (maSach, soLuong = 1) =>
        request('/gh/addGH', {
            method: 'POST',
            body: { maSach: Number(maSach), soLuong: Number(soLuong) },
        }),

    updateQuantity: (maSach, action) =>
        request('/gh/update-soluong', {
            method: 'PUT',
            body: { maSach: Number(maSach), action }, // 'INCREASE' | 'DECREASE'
        }),

    removeItem: (maSach) =>
        request(`/gh/delete-GH/${encodeURIComponent(maSach)}`, {
            method: 'DELETE',
        }),
};
