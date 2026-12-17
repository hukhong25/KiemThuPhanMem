import { request } from '../core/http.js';

/**
 * Endpoint: /don-hang (DonHangController)
 * - POST /don-hang/createDH
 * - GET  /don-hang/getALLDH
 * - GET  /don-hang/getDH/{maDH}
 * - GET  /don-hang/don_hang_of_KH
 * - PUT  /don-hang/{maDonHang}/updateTT
 * - PUT  /don-hang/{maDonHang}/updateTTofKH
 */
export const DonHangAPI = {
    create: (payload) =>
        request('/don-hang/createDH', {
            method: 'POST',
            body: payload,
        }),

    getAll: () => request('/don-hang/getALLDH'),

    getById: (maDH) => request(`/don-hang/getDH/${encodeURIComponent(maDH)}`),

    getOfCustomer: () => request('/don-hang/don_hang_of_KH'),

    updateStatusAdmin: (maDonHang, trangThai) =>
        request(`/don-hang/${encodeURIComponent(maDonHang)}/updateTT`, {
            method: 'PUT',
            body: { maDonHang: Number(maDonHang), trangThai },
        }),

    updateStatusCustomer: (maDonHang, trangThai) =>
        request(`/don-hang/${encodeURIComponent(maDonHang)}/updateTTofKH`, {
            method: 'PUT',
            body: { maDonHang: Number(maDonHang), trangThai },
        }),
};
