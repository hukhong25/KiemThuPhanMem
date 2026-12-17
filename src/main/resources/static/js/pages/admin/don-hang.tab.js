import { DonHangAPI } from '../../api/don-hang.api.js';
import { ORDER_STATUS_LIST, getOrderStatusMeta, formatMoney, formatDate, escapeHtml } from '../../config.js';
import { renderEndpointPills, openModal, showToast } from '../../core/ui.js';

export async function renderAdminDonHangTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Đơn hàng</h2>
                <p class="page-subtitle">Tra cứu toàn bộ đơn hàng, xem chi tiết và cập nhật tiến trình giao</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/don-hang/getALLDH' },
                { method: 'GET', path: '/don-hang/getDH/{maDH}' },
                { method: 'PUT', path: '/don-hang/{maDonHang}/updateTT' },
            ])}
        </div>
        <div id="admin-dh-wrap"><div class="card-box empty-state">Đang tải danh sách đơn hàng...</div></div>
    `;

    await loadOrdersTable();
}

async function loadOrdersTable() {
    const wrap = document.getElementById('admin-dh-wrap');
    try {
        const res = await DonHangAPI.getAll();
        const orders = res?.result || [];

        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã ĐH</th>
                            <th>Ngày đặt</th>
                            <th>Người nhận</th>
                            <th style="text-align:right;">Tổng tiền</th>
                            <th>Trạng thái hiện tại</th>
                            <th>Cập nhật trạng thái</th>
                            <th style="text-align:right;">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            orders.length
                                ? orders
                                      .map((o) => {
                                          const st = getOrderStatusMeta(o.trangThai);
                                          return `
                                        <tr>
                                            <td><strong>#${o.maDonHang}</strong></td>
                                            <td>${formatDate(o.ngayDat)}</td>
                                            <td>
                                                <div><strong>${escapeHtml(o.tenNguoiNhan)}</strong></div>
                                                <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(o.soDTNguoiNhan || '')}</div>
                                            </td>
                                            <td style="text-align:right;font-weight:700;color:var(--danger);">${formatMoney(o.tongTien)}</td>
                                            <td><span class="status-pill ${st.cls}">${escapeHtml(st.label)}</span></td>
                                            <td>
                                                <div style="display:flex;gap:0.35rem;">
                                                    <select class="form-select" style="font-size:0.8rem;padding:0.3rem 0.5rem;" data-status-sel="${o.maDonHang}">
                                                        ${ORDER_STATUS_LIST.map(
                                                            (s) =>
                                                                `<option value="${s.code}" ${s.code === st.code ? 'selected' : ''}>${s.label}</option>`
                                                        ).join('')}
                                                    </select>
                                                    <button class="btn btn-primary btn-sm" data-save-status="${o.maDonHang}">Lưu</button>
                                                </div>
                                            </td>
                                            <td style="text-align:right;">
                                                <button class="btn btn-outline btn-sm" data-view-dh="${o.maDonHang}"><i class="fa-solid fa-eye"></i></button>
                                            </td>
                                        </tr>`;
                                      })
                                      .join('')
                                : `<tr><td colspan="7" style="text-align:center;">Chưa có đơn hàng nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-save-status]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-save-status');
                const sel = wrap.querySelector(`[data-status-sel="${id}"]`);
                try {
                    await DonHangAPI.updateStatusAdmin(id, sel.value);
                    showToast(`Đã cập nhật trạng thái đơn #${id}!`, 'success');
                    await loadOrdersTable();
                } catch (err) {
                    showToast(`Cập nhật thất bại: ${err.message}`, 'error');
                }
            });
        });

        wrap.querySelectorAll('[data-view-dh]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-view-dh');
                try {
                    const detailRes = await DonHangAPI.getById(id);
                    const d = detailRes?.result || {};
                    openModal({
                        title: `Chi tiết Đơn hàng #${d.maDonHang} (GET /don-hang/getDH/${id})`,
                        bodyHtml: `
                            <div style="display:grid;grid-template-columns:160px 1fr;gap:0.5rem 1rem;font-size:0.9rem;">
                                <strong>Người nhận:</strong><span>${escapeHtml(d.tenNguoiNhan)}</span>
                                <strong>Số điện thoại:</strong><span>${escapeHtml(d.soDTNguoiNhan)}</span>
                                <strong>Email:</strong><span>${escapeHtml(d.email || '—')}</span>
                                <strong>Địa chỉ giao:</strong><span>${escapeHtml(d.diaChiGiaoHang || '')}${d.quanHuyen?.tenQuanHuyen ? ', ' + escapeHtml(d.quanHuyen.tenQuanHuyen) : ''}</span>
                                <strong>Ngày đặt:</strong><span>${formatDate(d.ngayDat)}</span>
                                <strong>Trạng thái:</strong><span>${escapeHtml(d.trangThai)}</span>
                                <strong>Phí giao hàng:</strong><span>${formatMoney(d.phiGiaoHang)}</span>
                                <strong>Mã giảm giá:</strong><span>${d.giamGia ? `#${d.giamGia.maGiamGia} (-${d.giamGia.chietKhau}%)` : 'Không áp dụng'}</span>
                                <strong>Phương thức TT:</strong><span>${escapeHtml(d.phuongThucThanhToan?.tenPTTT || '—')}</span>
                                <strong>Nhân viên xử lý:</strong><span>${escapeHtml(d.nhanVien?.hoTen || d.nhanVien?.tenDangNhap || '—')}</span>
                                <strong>Tổng thanh toán:</strong><strong style="color:var(--danger);">${formatMoney(d.tongTien)}</strong>
                            </div>
                        `,
                    });
                } catch (err) {
                    showToast(`Không tải được chi tiết đơn: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">Lỗi tải đơn hàng (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}</div>`;
    }
}
