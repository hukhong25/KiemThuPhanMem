import { GiamGiaAPI } from '../api/giam-gia.api.js';
import { state } from '../core/state.js';
import { navigate } from '../core/router.js';
import { formatMoney, formatDate, escapeHtml } from '../config.js';
import { setAppContent, renderEndpointPills } from '../core/ui.js';

export async function renderGiamGiaPage() {
    setAppContent(`
        <div class="page-header">
            <div>
                <h2 class="page-title">Ưu đãi &amp; Mã giảm giá</h2>
                <p class="page-subtitle">Danh sách chương trình chiết khấu áp dụng khi thanh toán đơn hàng</p>
            </div>
            ${renderEndpointPills([{ method: 'GET', path: '/giam-gia' }])}
        </div>
        <div id="vouchers-wrap"><div class="card-box empty-state">Đang tải danh sách mã giảm giá...</div></div>
    `);

    try {
        const res = await GiamGiaAPI.getAll();
        const vouchers = res?.result || [];
        state.vouchers = vouchers;

        const wrap = document.getElementById('vouchers-wrap');
        if (!vouchers.length) {
            wrap.innerHTML = `
                <div class="card-box empty-state">
                    <i class="fa-solid fa-ticket"></i>
                    <p>Hiện chưa có chương trình giảm giá nào.</p>
                </div>`;
            return;
        }

        const today = new Date().toISOString().slice(0, 10);
        wrap.innerHTML = `
            <div class="voucher-grid">
                ${vouchers
                    .map((v) => {
                        const active =
                            (!v.ngayBatDau || today >= v.ngayBatDau) &&
                            (!v.ngayKetThuc || today <= v.ngayKetThuc);
                        return `
                            <div class="voucher-card">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span class="ep-pill">Mã #${v.maGiamGia}</span>
                                    <span class="status-pill ${active ? 'status-done' : 'status-cancelled'}">
                                        ${active ? 'Đang hiệu lực' : 'Ngoài hiệu lực'}
                                    </span>
                                </div>
                                <div class="voucher-percent">Giảm ${v.chietKhau || 0}%</div>
                                <div style="font-size:0.9rem;color:var(--text-primary);font-weight:500;">
                                    ${escapeHtml(v.moTa || 'Ưu đãi dành cho khách hàng FBC Bookstore')}
                                </div>
                                <div style="font-size:0.82rem;color:var(--text-secondary);">
                                    <div><i class="fa-solid fa-coins"></i> Đơn tối thiểu: <strong>${formatMoney(v.donHangToiThieu)}</strong></div>
                                    <div><i class="fa-regular fa-calendar"></i> Hiệu lực: ${formatDate(v.ngayBatDau)} → ${formatDate(v.ngayKetThuc)}</div>
                                </div>
                                <div style="margin-top:auto;padding-top:0.65rem;">
                                    <button class="btn btn-primary btn-sm" style="width:100%;" data-use-voucher="${v.maGiamGia}" ${active ? '' : 'disabled'}>
                                        <i class="fa-solid fa-bag-shopping"></i> Dùng tại Giỏ hàng
                                    </button>
                                </div>
                            </div>`;
                    })
                    .join('')}
            </div>`;

        wrap.querySelectorAll('[data-use-voucher]').forEach((btn) => {
            btn.addEventListener('click', () => navigate('/gh'));
        });
    } catch (err) {
        document.getElementById('vouchers-wrap').innerHTML = `
            <div class="alert-box alert-danger">Không thể tải mã giảm giá: ${escapeHtml(err.message)}</div>`;
    }
}
