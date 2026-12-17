import { DonHangAPI } from '../api/don-hang.api.js';
import { state } from '../core/state.js';
import { navigate } from '../core/router.js';
import { formatMoney, formatDate, getOrderStatusMeta, escapeHtml } from '../config.js';
import { setAppContent, renderEndpointPills, showToast } from '../core/ui.js';

export async function renderDonHangPage() {
    if (!state.token) {
        setAppContent(`
            <div class="card-box empty-state">
                <i class="fa-solid fa-lock"></i>
                <h3>Yêu cầu đăng nhập</h3>
                <p>Đăng nhập để xem lịch sử và trạng thái các đơn hàng của bạn.</p>
                <button class="btn btn-primary" id="ord-go-login">Đăng nhập</button>
            </div>
        `);
        document.getElementById('ord-go-login').addEventListener('click', () => navigate('/auth'));
        return;
    }

    setAppContent(`
        <div class="page-header">
            <div>
                <h2 class="page-title">Đơn hàng của tôi</h2>
                <p class="page-subtitle">Theo dõi trạng thái xử lý hoặc yêu cầu hủy/trả đơn hàng</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/don-hang/don_hang_of_KH' },
                { method: 'PUT', path: '/don-hang/{maDonHang}/updateTTofKH' },
            ])}
        </div>
        <div id="orders-container"><div class="card-box empty-state">Đang tải danh sách đơn hàng...</div></div>
    `);

    await loadOrders();
}

async function loadOrders() {
    const container = document.getElementById('orders-container');
    if (!container) return;

    try {
        const res = await DonHangAPI.getOfCustomer();
        const orders = res?.result || [];

        if (!orders.length) {
            container.innerHTML = `
                <div class="card-box empty-state">
                    <i class="fa-solid fa-box-open"></i>
                    <p style="font-weight:600;">Bạn chưa có đơn hàng nào.</p>
                    <button class="btn btn-primary" id="ord-shop">Mua sách ngay</button>
                </div>`;
            document.getElementById('ord-shop')?.addEventListener('click', () => navigate('/sach'));
            return;
        }

        container.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã ĐH</th>
                            <th>Ngày đặt</th>
                            <th>Người nhận &amp; Địa chỉ</th>
                            <th>Thanh toán</th>
                            <th style="text-align:right;">Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th style="text-align:right;">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders
                            .map((o) => {
                                const st = getOrderStatusMeta(o.trangThai);
                                const canCancel = st.code === 'CHO_XAC_NHAN' || st.code === 'DA_XAC_NHAN';
                                const canReturn = st.code === 'DA_GIAO';
                                return `
                                    <tr>
                                        <td><strong>#${o.maDonHang}</strong></td>
                                        <td>${formatDate(o.ngayDat)}</td>
                                        <td>
                                            <div><strong>${escapeHtml(o.tenNguoiNhan)}</strong> • ${escapeHtml(o.soDTNguoiNhan)}</div>
                                            <div style="font-size:0.8rem;color:var(--text-muted);">
                                                ${escapeHtml(o.diaChiGiaoHang || '')}${o.quanHuyen?.tenQuanHuyen ? ', ' + escapeHtml(o.quanHuyen.tenQuanHuyen) : ''}
                                            </div>
                                        </td>
                                        <td>${escapeHtml(o.phuongThucThanhToan?.tenPTTT || 'COD')}</td>
                                        <td style="text-align:right;font-weight:700;color:var(--danger);">${formatMoney(o.tongTien)}</td>
                                        <td><span class="status-pill ${st.cls}">${escapeHtml(st.label)}</span></td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            ${
                                                canCancel
                                                    ? `<button class="btn btn-danger btn-sm" data-kh-status="DA_HUY" data-id="${o.maDonHang}">Hủy đơn</button>`
                                                    : ''
                                            }
                                            ${
                                                canReturn
                                                    ? `<button class="btn btn-outline btn-sm" data-kh-status="TRA_HANG" data-id="${o.maDonHang}">Trả hàng</button>`
                                                    : ''
                                            }
                                            ${!canCancel && !canReturn ? '<span style="color:var(--text-muted);font-size:0.8rem;">—</span>' : ''}
                                        </td>
                                    </tr>
                                `;
                            })
                            .join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.querySelectorAll('[data-kh-status]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const maDonHang = btn.getAttribute('data-id');
                const status = btn.getAttribute('data-kh-status');
                const actionLabel = status === 'DA_HUY' ? 'hủy' : 'yêu cầu trả';
                if (!confirm(`Xác nhận ${actionLabel} đơn hàng #${maDonHang}?`)) return;
                try {
                    await DonHangAPI.updateStatusCustomer(maDonHang, status);
                    showToast(`Đã cập nhật trạng thái đơn hàng #${maDonHang}!`, 'success');
                    await loadOrders();
                } catch (err) {
                    showToast(`Lỗi cập nhật đơn hàng: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        container.innerHTML = `
            <div class="alert-box alert-warning">
                <strong>Không thể tải đơn hàng từ <code>GET /don-hang/don_hang_of_KH</code> (HTTP ${err.status || 'ERR'}):</strong>
                <p style="margin:0.35rem 0 0;">${escapeHtml(err.message)}</p>
                <p style="margin:0.35rem 0 0;font-size:0.84rem;">
                    Gợi ý kiểm thử: Trong <code>DonHangService.getDHofKH()</code>, backend đang gắn <code>@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")</code> nên tài khoản <code>USER</code> thường sẽ nhận 403.
                </p>
            </div>`;
    }
}
