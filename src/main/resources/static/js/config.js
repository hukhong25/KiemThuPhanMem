/**
 * Cấu hình chung & hằng số khớp với Backend FBC_Book_Store
 */
export const API_BASE =
    window.location.port === '8081'
        ? '/store'
        : 'http://localhost:8081/store';

export const TOKEN_STORAGE_KEY = 'fbc_jwt_token';

/**
 * Khớp enum TrangThai trong backend (com.bookstore.book_sell_service.enums.TrangThai)
 */
export const ORDER_STATUS_LIST = [
    { code: 'CHO_XAC_NHAN', label: 'Chờ xác nhận', cls: 'status-waiting' },
    { code: 'DA_XAC_NHAN', label: 'Đã xác nhận', cls: 'status-confirmed' },
    { code: 'DANG_CHUAN_BI', label: 'Đang chuẩn bị', cls: 'status-confirmed' },
    { code: 'DANG_GIAO', label: 'Đang giao', cls: 'status-shipping' },
    { code: 'DA_GIAO', label: 'Đã giao', cls: 'status-done' },
    { code: 'DA_HUY', label: 'Đã hủy', cls: 'status-cancelled' },
    { code: 'TRA_HANG', label: 'Trả hàng', cls: 'status-cancelled' },
];

export function getOrderStatusMeta(labelOrCode) {
    return (
        ORDER_STATUS_LIST.find(
            (s) => s.code === labelOrCode || s.label === labelOrCode
        ) || { code: labelOrCode || '', label: labelOrCode || 'Không rõ', cls: 'status-waiting' }
    );
}

export function formatMoney(value) {
    const num = Number(value || 0);
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(num);
}

export function formatDate(dateVal) {
    if (!dateVal) return '—';
    return String(dateVal);
}

export function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
