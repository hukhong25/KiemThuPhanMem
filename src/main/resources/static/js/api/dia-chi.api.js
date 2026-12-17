import { request } from '../core/http.js';

/**
 * Endpoint: /tinh & /quan-huyen (TinhController, QuanHuyenController)
 * - GET  /tinh
 * - POST /tinh
 * - GET  /quan-huyen
 * - POST /quan-huyen
 */
export const DiaChiAPI = {
    getTinhs: () => request('/tinh'),
    createTinh: (tenTinh) =>
        request('/tinh', { method: 'POST', body: { tenTinh } }),

    getQuanHuyens: () => request('/quan-huyen'),
    createQuanHuyen: (tenQuanHuyen, maTinh) =>
        request('/quan-huyen', {
            method: 'POST',
            body: { tenQuanHuyen, maTinh: Number(maTinh) },
        }),
};
