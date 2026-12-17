import { GioHangAPI } from '../api/gio-hang.api.js';
import { DonHangAPI } from '../api/don-hang.api.js';
import { GiamGiaAPI } from '../api/giam-gia.api.js';
import { DiaChiAPI } from '../api/dia-chi.api.js';
import { state, setCart } from '../core/state.js';
import { navigate } from '../core/router.js';
import { formatMoney, escapeHtml } from '../config.js';
import { setAppContent, renderEndpointPills, showToast } from '../core/ui.js';

const DEFAULT_SHIP_FEE = 30000;

export async function renderGioHangPage() {
    if (!state.token) {
        setAppContent(`
            <div class="card-box empty-state">
                <i class="fa-solid fa-lock"></i>
                <h3>Bạn chưa đăng nhập</h3>
                <p>Vui lòng đăng nhập tài khoản khách hàng để xem giỏ hàng và đặt mua sách.</p>
                <button class="btn btn-primary" id="cart-go-login">Đăng nhập ngay</button>
            </div>
        `);
        document.getElementById('cart-go-login').addEventListener('click', () => navigate('/auth'));
        return;
    }

    setAppContent(`
        <div class="page-header">
            <div>
                <h2 class="page-title">Giỏ hàng &amp; Đặt hàng</h2>
                <p class="page-subtitle">Quản lý sản phẩm đã chọn, áp dụng mã giảm giá và xác nhận đơn giao</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/gh/GH_of_user' },
                { method: 'PUT', path: '/gh/update-soluong' },
                { method: 'DELETE', path: '/gh/delete-GH/{maSach}' },
                { method: 'POST', path: '/don-hang/createDH' },
            ])}
        </div>
        <div id="cart-content"><div class="card-box empty-state">Đang tải giỏ hàng...</div></div>
    `);

    await loadAndRenderCart();
}

async function loadAndRenderCart() {
    const container = document.getElementById('cart-content');
    if (!container) return;

    const [cartRes, voucherRes, tinhRes, qhRes] = await Promise.allSettled([
        GioHangAPI.getMyCart(),
        GiamGiaAPI.getAll(),
        state.provinces.length ? Promise.resolve({ result: state.provinces }) : DiaChiAPI.getTinhs(),
        state.districts.length ? Promise.resolve({ result: state.districts }) : DiaChiAPI.getQuanHuyens(),
    ]);

    if (voucherRes.status === 'fulfilled') state.vouchers = voucherRes.value?.result || [];
    if (tinhRes.status === 'fulfilled') state.provinces = tinhRes.value?.result || [];
    if (qhRes.status === 'fulfilled') state.districts = qhRes.value?.result || [];

    if (cartRes.status === 'rejected') {
        setCart(null);
        container.innerHTML = `
            <div class="card-box empty-state">
                <i class="fa-solid fa-cart-shopping"></i>
                <p style="font-weight:600;margin-bottom:0.35rem;">Giỏ hàng của bạn đang trống</p>
                <p style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(cartRes.reason?.message || '')}</p>
                <button class="btn btn-primary" id="cart-shop-now">Khám phá kho sách</button>
            </div>`;
        document.getElementById('cart-shop-now')?.addEventListener('click', () => navigate('/sach'));
        return;
    }

    const cart = cartRes.value?.result;
    setCart(cart);
    const items = cart?.chiTietGHResponses || [];

    if (!items.length) {
        container.innerHTML = `
            <div class="card-box empty-state">
                <i class="fa-solid fa-cart-shopping"></i>
                <p style="font-weight:600;">Giỏ hàng hiện chưa có sản phẩm nào.</p>
                <button class="btn btn-primary" id="cart-shop-now">Chọn sách ngay</button>
            </div>`;
        document.getElementById('cart-shop-now')?.addEventListener('click', () => navigate('/sach'));
        return;
    }

    const subtotal = Number(cart.tongTien || 0);
    const u = state.user?.raw || {};

    container.innerHTML = `
        <div class="split-layout">
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Sách</th>
                            <th>Đơn giá</th>
                            <th style="text-align:center;">Số lượng</th>
                            <th style="text-align:right;">Thành tiền</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items
                            .map(
                                (it) => `
                            <tr>
                                <td>
                                    <a href="#/sach/${it.sach?.maSach}" style="font-weight:600;">${escapeHtml(it.sach?.tenSach || 'Sách')}</a>
                                    <div style="font-size:0.78rem;color:var(--text-muted);">Mã: #${it.sach?.maSach}</div>
                                </td>
                                <td>${formatMoney(it.giaTien ?? it.sach?.donGia)}</td>
                                <td style="text-align:center;">
                                    <div class="qty-control">
                                        <button type="button" data-qty-act="DECREASE" data-id="${it.sach?.maSach}">−</button>
                                        <span>${it.soLuong}</span>
                                        <button type="button" data-qty-act="INCREASE" data-id="${it.sach?.maSach}">+</button>
                                    </div>
                                </td>
                                <td style="text-align:right;font-weight:600;">${formatMoney(it.thanhTien)}</td>
                                <td style="text-align:right;">
                                    <button class="btn btn-ghost btn-sm" data-remove-id="${it.sach?.maSach}" title="Xóa khỏi giỏ">
                                        <i class="fa-solid fa-trash-can" style="color:var(--danger);"></i>
                                    </button>
                                </td>
                            </tr>`
                            )
                            .join('')}
                    </tbody>
                </table>
            </div>

            <form class="card-box" id="checkout-form">
                <h3 style="margin:0 0 0.85rem;font-family:var(--font-serif);color:var(--navy-900);">Thông tin đặt hàng</h3>
                <div class="form-grid">
                    <div class="form-group full">
                        <label class="form-label">Họ tên người nhận *</label>
                        <input type="text" id="co-name" class="form-control" value="${escapeHtml(u.hoTen || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Số điện thoại *</label>
                        <input type="tel" id="co-phone" class="form-control" value="${escapeHtml(u.soDT || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" id="co-email" class="form-control" value="${escapeHtml(u.email || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tỉnh / Thành phố *</label>
                        <select id="co-tinh" class="form-select" required>
                            <option value="">— Chọn Tỉnh/TP —</option>
                            ${state.provinces
                                .map((t) => `<option value="${t.maTinh}">${escapeHtml(t.tenTinh)}</option>`)
                                .join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Quận / Huyện *</label>
                        <select id="co-qh" class="form-select" required>
                            <option value="">— Chọn Quận/Huyện —</option>
                            ${state.districts
                                .map((q) => `<option value="${q.maQuanHuyen}">${escapeHtml(q.tenQuanHuyen)}</option>`)
                                .join('')}
                        </select>
                    </div>
                    <div class="form-group full">
                        <label class="form-label">Địa chỉ giao hàng chi tiết *</label>
                        <input type="text" id="co-addr" class="form-control" value="${escapeHtml(u.diaChi || '')}" placeholder="Số nhà, tên đường, phường/xã..." required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Phương thức thanh toán (maPTTT)</label>
                        <select id="co-pttt" class="form-select">
                            <option value="1">1 — Thanh toán khi nhận hàng (COD)</option>
                            <option value="2">2 — Chuyển khoản ngân hàng</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Phí giao hàng (VND)</label>
                        <input type="number" id="co-ship" class="form-control" value="${DEFAULT_SHIP_FEE}" min="0" step="1000" required>
                    </div>
                    <div class="form-group full">
                        <label class="form-label">Áp dụng mã giảm giá (GET /giam-gia)</label>
                        <select id="co-voucher" class="form-select">
                            <option value="">— Không sử dụng mã giảm giá —</option>
                            ${state.vouchers
                                .map(
                                    (v) =>
                                        `<option value="${v.maGiamGia}" data-pct="${v.chietKhau || 0}" data-min="${v.donHangToiThieu || 0}">
                                            #${v.maGiamGia} — Giảm ${v.chietKhau}% (Đơn tối thiểu ${formatMoney(v.donHangToiThieu)}) ${v.moTa ? '- ' + escapeHtml(v.moTa) : ''}
                                        </option>`
                                )
                                .join('')}
                        </select>
                    </div>
                </div>

                <div style="margin-top:1rem;padding-top:0.85rem;border-top:1px solid var(--border-light);display:flex;flex-direction:column;gap:0.35rem;font-size:0.9rem;">
                    <div style="display:flex;justify-content:space-between;">
                        <span>Tạm tính tiền hàng:</span>
                        <strong>${formatMoney(subtotal)}</strong>
                    </div>
                    <div style="display:flex;justify-content:space-between;color:var(--success);">
                        <span>Chiết khấu mã giảm giá:</span>
                        <strong id="co-discount-val">−0 ₫</strong>
                    </div>
                    <div style="display:flex;justify-content:space-between;">
                        <span>Phí vận chuyển:</span>
                        <strong id="co-ship-val">${formatMoney(DEFAULT_SHIP_FEE)}</strong>
                    </div>
                    <div style="display:flex;justify-content:space-between;font-size:1.1rem;padding-top:0.45rem;border-top:1px dashed var(--border-strong);color:var(--danger);">
                        <strong>Tổng thanh toán:</strong>
                        <strong id="co-grand-total">${formatMoney(subtotal + DEFAULT_SHIP_FEE)}</strong>
                    </div>
                </div>

                <button type="submit" class="btn btn-accent" style="width:100%;margin-top:1rem;padding:0.7rem;">
                    <i class="fa-solid fa-check-circle"></i> Xác nhận đặt hàng (POST /don-hang/createDH)
                </button>
            </form>
        </div>
    `;

    // Bind quantity update & delete
    container.querySelectorAll('[data-qty-act]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            try {
                await GioHangAPI.updateQuantity(btn.getAttribute('data-id'), btn.getAttribute('data-qty-act'));
                await loadAndRenderCart();
            } catch (err) {
                showToast(`Lỗi cập nhật số lượng: ${err.message}`, 'error');
            }
        });
    });

    container.querySelectorAll('[data-remove-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            try {
                await GioHangAPI.removeItem(btn.getAttribute('data-remove-id'));
                showToast('Đã xóa sản phẩm khỏi giỏ hàng.', 'success');
                await loadAndRenderCart();
            } catch (err) {
                showToast(`Lỗi xóa sản phẩm: ${err.message}`, 'error');
            }
        });
    });

    // Cascading Province -> District
    const tinhSel = document.getElementById('co-tinh');
    const qhSel = document.getElementById('co-qh');
    tinhSel.addEventListener('change', () => {
        const maTinh = tinhSel.value;
        const filtered = maTinh
            ? state.districts.filter((q) => String(q.tinh?.maTinh ?? q.maTinh) === String(maTinh))
            : state.districts;
        qhSel.innerHTML =
            `<option value="">— Chọn Quận/Huyện —</option>` +
            filtered.map((q) => `<option value="${q.maQuanHuyen}">${escapeHtml(q.tenQuanHuyen)}</option>`).join('');
    });

    // Live total recalculation
    const recalcTotal = () => {
        const vSel = document.getElementById('co-voucher');
        const opt = vSel.options[vSel.selectedIndex];
        const pct = Number(opt?.getAttribute('data-pct') || 0);
        const ship = Math.max(0, Number(document.getElementById('co-ship').value || 0));
        const discount = (subtotal * pct) / 100;
        const grand = subtotal - discount + ship;
        document.getElementById('co-discount-val').textContent = `−${formatMoney(discount)}`;
        document.getElementById('co-ship-val').textContent = formatMoney(ship);
        document.getElementById('co-grand-total').textContent = formatMoney(grand);
    };

    document.getElementById('co-voucher').addEventListener('change', recalcTotal);
    document.getElementById('co-ship').addEventListener('input', recalcTotal);

    // Submit order: POST /don-hang/createDH
    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const maGiamGiaVal = document.getElementById('co-voucher').value;
        const payload = {
            tenNguoiNhan: document.getElementById('co-name').value.trim(),
            soDTNguoiNhan: document.getElementById('co-phone').value.trim(),
            email: document.getElementById('co-email').value.trim(),
            diaChiGiaoHang: document.getElementById('co-addr').value.trim(),
            maQuanHuyen: Number(document.getElementById('co-qh').value),
            maPTTT: Number(document.getElementById('co-pttt').value),
            phiGiaoHang: Number(document.getElementById('co-ship').value || 0),
            maGiamGia: maGiamGiaVal ? Number(maGiamGiaVal) : null,
        };

        try {
            const res = await DonHangAPI.create(payload);
            const maDH = res?.result?.maDonHang;
            setCart(null);
            showToast(`Đặt hàng thành công! Mã đơn hàng #${maDH || ''}`, 'success');
            navigate('/don-hang');
        } catch (err) {
            showToast(`Đặt hàng thất bại: ${err.message}`, 'error');
        }
    });
}
