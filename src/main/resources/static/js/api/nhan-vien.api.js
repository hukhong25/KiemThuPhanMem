import { request } from '../core/http.js';

/**
 * Endpoint: /nv (NhanVienController)
 * - POST   /nv
 * - GET    /nv
 * - GET    /nv/{maNV}
 * - GET    /nv/myInfo
 * - PUT    /nv/{maNV}
 * - DELETE /nv/{maNV}
 */
export const NhanVienAPI = {
    create: ({ tenDangNhap, matKhau, hoTen, soCCCD }) =>
        request('/nv', {
            method: 'POST',
            body: { tenDangNhap, matKhau, hoTen, soCCCD },
        }),

    getAll: () => request('/nv'),

    getById: (maNV) => request(`/nv/${encodeURIComponent(maNV)}`),

    getMyInfo: () => request('/nv/myInfo'),

    update: (maNV, { tenDangNhap, matKhau }) =>
        request(`/nv/${encodeURIComponent(maNV)}`, {
            method: 'PUT',
            body: { tenDangNhap, matKhau },
        }),

    remove: (maNV) =>
        request(`/nv/${encodeURIComponent(maNV)}`, { method: 'DELETE' }),
};
