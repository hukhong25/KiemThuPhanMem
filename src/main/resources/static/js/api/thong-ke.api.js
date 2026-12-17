import { request } from '../core/http.js';

/**
 * Endpoint: /baocao_doanhthu (ThongKe_BaoCaoController)
 * - GET /baocao_doanhthu
 */
export const ThongKeAPI = {
    getReport: () => request('/baocao_doanhthu'),
};
