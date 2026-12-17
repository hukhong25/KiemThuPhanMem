import { request } from '../core/http.js';

/**
 * Endpoint: /kh (KhachHangController)
 * - POST   /kh
 * - GET    /kh
 * - GET    /kh/{maKH}
 * - GET    /kh/myInfo
 * - PUT    /kh/{maKH}
 * - PUT    /kh/password/{maKH}
 * - DELETE /kh/{maKH}
 */
export const KhachHangAPI = {
    register: (payload) =>
        request('/kh', { method: 'POST', body: payload, auth: false }),

    getAll: () => request('/kh'),

    getById: (maKH) => request(`/kh/${encodeURIComponent(maKH)}`),

    getMyInfo: () => request('/kh/myInfo'),

    update: (maKH, payload) =>
        request(`/kh/${encodeURIComponent(maKH)}`, { method: 'PUT', body: payload }),

    updatePassword: (maKH, { matKhau, newPassWord, verifynewPassWord }) =>
        request(`/kh/password/${encodeURIComponent(maKH)}`, {
            method: 'PUT',
            body: { matKhau, newPassWord, verifynewPassWord },
        }),

    remove: (maKH) =>
        request(`/kh/${encodeURIComponent(maKH)}`, { method: 'DELETE' }),
};
