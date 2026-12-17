import { KhachHangAPI } from '../api/khach-hang.api.js';
import { NhanVienAPI } from '../api/nhan-vien.api.js';
import { DiaChiAPI } from '../api/dia-chi.api.js';
import { state } from '../core/state.js';
import { navigate } from '../core/router.js';
import { escapeHtml } from '../config.js';
import { setAppContent, renderEndpointPills, showToast } from '../core/ui.js';

export async function renderKhachHangPage(onProfileUpdated) {
    if (!state.token || !state.user) {
        setAppContent(`
            <div class="card-box empty-state">
                <i class="fa-solid fa-user-lock"></i>
                <h3>Chưa đăng nhập</h3>
                <p>Vui lòng đăng nhập để xem và cập nhật thông tin tài khoản cá nhân.</p>
                <button class="btn btn-primary" id="prof-login">Đăng nhập</button>
            </div>
        `);
        document.getElementById('prof-login').addEventListener('click', () => navigate('/auth'));
        return;
    }

    // Nếu là tài khoản nhân viên (/nv/myInfo)
    if (state.user.accountType === 'NV') {
        let nv = state.user.raw || {};
        try {
            const res = await NhanVienAPI.getMyInfo();
            if (res?.result) nv = res.result;
        } catch {}

        setAppContent(`
            <div class="page-header">
                <div>
                    <h2 class="page-title">Hồ sơ Nhân viên</h2>
                    <p class="page-subtitle">Thông tin tài khoản nhân sự đang đăng nhập</p>
                </div>
                ${renderEndpointPills([{ method: 'GET', path: '/nv/myInfo' }])}
            </div>
            <div class="card-box" style="max-width:640px;">
                <div style="display:grid;grid-template-columns:160px 1fr;gap:0.65rem 1rem;">
                    <strong>Mã nhân viên:</strong><span>#${escapeHtml(nv.maNV)}</span>
                    <strong>Tên đăng nhập:</strong><span>${escapeHtml(nv.tenDangNhap)}</span>
                    <strong>Họ và tên:</strong><span>${escapeHtml(nv.hoTen || '—')}</span>
                    <strong>Số CCCD:</strong><span>${escapeHtml(nv.soCCCD || '—')}</span>
                    <strong>Vai trò:</strong><span>${escapeHtml((nv.roles || []).join(', '))}</span>
                </div>
            </div>
        `);
        return;
    }

    // Tài khoản khách hàng (/kh/myInfo)
    const [infoRes, tRes, qRes] = await Promise.allSettled([
        KhachHangAPI.getMyInfo(),
        state.provinces.length ? Promise.resolve({ result: state.provinces }) : DiaChiAPI.getTinhs(),
        state.districts.length ? Promise.resolve({ result: state.districts }) : DiaChiAPI.getQuanHuyens(),
    ]);

    if (tRes.status === 'fulfilled') state.provinces = tRes.value?.result || [];
    if (qRes.status === 'fulfilled') state.districts = qRes.value?.result || [];

    const kh = infoRes.status === 'fulfilled' ? infoRes.value?.result : state.user.raw;
    if (!kh) {
        setAppContent(`<div class="alert-box alert-danger">Không tải được thông tin hồ sơ khách hàng.</div>`);
        return;
    }

    setAppContent(`
        <div class="page-header">
            <div>
                <h2 class="page-title">Tài khoản cá nhân</h2>
                <p class="page-subtitle">Xem, cập nhật hồ sơ và đổi mật khẩu tài khoản #${escapeHtml(kh.maKH)}</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/kh/myInfo' },
                { method: 'PUT', path: `/kh/${kh.maKH}` },
                { method: 'PUT', path: `/kh/password/${kh.maKH}` },
            ])}
        </div>

        <div class="split-layout">
            <form class="card-box" id="profile-update-form">
                <h3 style="margin:0 0 0.85rem;font-family:var(--font-serif);color:var(--navy-900);">Thông tin hồ sơ</h3>
                <div class="form-grid">
                    <div class="form-group">
                        <label class="form-label">Tên đăng nhập</label>
                        <input type="text" class="form-control" value="${escapeHtml(kh.userName || '')}" disabled>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Vai trò</label>
                        <input type="text" class="form-control" value="${escapeHtml((kh.roles || []).join(', '))}" disabled>
                    </div>
                    <div class="form-group full">
                        <label class="form-label">Họ và tên *</label>
                        <input type="text" id="pf-name" class="form-control" value="${escapeHtml(kh.hoTen || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" id="pf-email" class="form-control" value="${escapeHtml(kh.email || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Số điện thoại *</label>
                        <input type="tel" id="pf-phone" class="form-control" value="${escapeHtml(kh.soDT || '')}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tỉnh / Thành phố</label>
                        <select id="pf-tinh" class="form-select">
                            <option value="">— Chọn Tỉnh/TP —</option>
                            ${state.provinces
                                .map(
                                    (t) =>
                                        `<option value="${t.maTinh}" ${t.tenTinh === kh.tenTinh ? 'selected' : ''}>${escapeHtml(t.tenTinh)}</option>`
                                )
                                .join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Quận / Huyện *</label>
                        <select id="pf-qh" class="form-select" required>
                            <option value="">— Chọn Quận/Huyện —</option>
                            ${state.districts
                                .map(
                                    (q) =>
                                        `<option value="${q.maQuanHuyen}" ${q.tenQuanHuyen === kh.tenQuanHuyen ? 'selected' : ''}>${escapeHtml(q.tenQuanHuyen)}</option>`
                                )
                                .join('')}
                        </select>
                    </div>
                    <div class="form-group full">
                        <label class="form-label">Địa chỉ chi tiết *</label>
                        <input type="text" id="pf-addr" class="form-control" value="${escapeHtml(kh.diaChi || '')}" required>
                    </div>
                </div>
                <button type="submit" class="btn btn-primary" style="margin-top:1rem;">
                    <i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi
                </button>
            </form>

            <form class="card-box" id="password-update-form">
                <h3 style="margin:0 0 0.85rem;font-family:var(--font-serif);color:var(--navy-900);">Đổi mật khẩu</h3>
                <div class="form-group" style="margin-bottom:0.85rem;">
                    <label class="form-label">Mật khẩu hiện tại *</label>
                    <input type="password" id="pw-old" class="form-control" required>
                </div>
                <div class="form-group" style="margin-bottom:0.85rem;">
                    <label class="form-label">Mật khẩu mới *</label>
                    <input type="password" id="pw-new" class="form-control" minlength="8" required>
                    <span class="form-hint">Tối thiểu 8 ký tự, gồm ít nhất 1 chữ hoa và 1 chữ số</span>
                </div>
                <div class="form-group" style="margin-bottom:1rem;">
                    <label class="form-label">Xác nhận mật khẩu mới *</label>
                    <input type="password" id="pw-confirm" class="form-control" minlength="8" required>
                </div>
                <button type="submit" class="btn btn-accent">
                    <i class="fa-solid fa-key"></i> Cập nhật mật khẩu
                </button>
            </form>
        </div>
    `);

    document.getElementById('pf-tinh').addEventListener('change', (e) => {
        const maTinh = e.target.value;
        const filtered = maTinh
            ? state.districts.filter((q) => String(q.tinh?.maTinh ?? q.maTinh) === String(maTinh))
            : state.districts;
        document.getElementById('pf-qh').innerHTML =
            `<option value="">— Chọn Quận/Huyện —</option>` +
            filtered.map((q) => `<option value="${q.maQuanHuyen}">${escapeHtml(q.tenQuanHuyen)}</option>`).join('');
    });

    document.getElementById('profile-update-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            hoTen: document.getElementById('pf-name').value.trim(),
            email: document.getElementById('pf-email').value.trim(),
            soDT: document.getElementById('pf-phone').value.trim(),
            diaChi: document.getElementById('pf-addr').value.trim(),
            maQuanHuyen: Number(document.getElementById('pf-qh').value),
        };
        try {
            await KhachHangAPI.update(kh.maKH, payload);
            showToast('Cập nhật thông tin hồ sơ thành công!', 'success');
            if (onProfileUpdated) await onProfileUpdated();
        } catch (err) {
            showToast(`Lỗi cập nhật hồ sơ: ${err.message}`, 'error');
        }
    });

    document.getElementById('password-update-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const matKhau = document.getElementById('pw-old').value;
        const newPassWord = document.getElementById('pw-new').value;
        const verifynewPassWord = document.getElementById('pw-confirm').value;

        if (newPassWord !== verifynewPassWord) {
            showToast('Mật khẩu xác nhận không khớp!', 'warning');
            return;
        }
        try {
            await KhachHangAPI.updatePassword(kh.maKH, { matKhau, newPassWord, verifynewPassWord });
            showToast('Đổi mật khẩu thành công!', 'success');
            e.target.reset();
        } catch (err) {
            showToast(`Lỗi đổi mật khẩu: ${err.message}`, 'error');
        }
    });
}
