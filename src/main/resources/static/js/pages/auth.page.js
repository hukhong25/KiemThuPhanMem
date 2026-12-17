import { AuthAPI } from '../api/auth.api.js';
import { KhachHangAPI } from '../api/khach-hang.api.js';
import { DiaChiAPI } from '../api/dia-chi.api.js';
import { state, setToken } from '../core/state.js';
import { navigate } from '../core/router.js';
import { escapeHtml } from '../config.js';
import { setAppContent, renderEndpointPills, showToast } from '../core/ui.js';

export async function renderAuthPage(onAuthSuccess) {
    // Tải địa giới hành chính cho form đăng ký
    if (!state.provinces.length || !state.districts.length) {
        const [tRes, qRes] = await Promise.allSettled([
            DiaChiAPI.getTinhs(),
            DiaChiAPI.getQuanHuyens(),
        ]);
        if (tRes.status === 'fulfilled') state.provinces = tRes.value?.result || [];
        if (qRes.status === 'fulfilled') state.districts = qRes.value?.result || [];
    }

    setAppContent(`
        <div class="page-header">
            <div>
                <h2 class="page-title">Xác thực &amp; Tài khoản</h2>
                <p class="page-subtitle">Đăng nhập, đăng ký tài khoản khách hàng và kiểm tra phiên JWT</p>
            </div>
            ${renderEndpointPills([
                { method: 'POST', path: '/auth/token' },
                { method: 'POST', path: '/auth/introspect' },
                { method: 'POST', path: '/auth/refresh' },
                { method: 'POST', path: '/auth/logout' },
                { method: 'POST', path: '/kh' },
            ])}
        </div>

        <div class="split-layout">
            <div class="card-box">
                <div style="display:flex;gap:0.5rem;margin-bottom:1.15rem;border-bottom:1px solid var(--border-light);padding-bottom:0.75rem;">
                    <button class="btn btn-primary btn-sm" id="tab-btn-login">Đăng nhập (POST /auth/token)</button>
                    <button class="btn btn-outline btn-sm" id="tab-btn-register">Đăng ký khách hàng (POST /kh)</button>
                </div>

                <!-- LOGIN FORM -->
                <form id="login-form">
                    <div class="form-group" style="margin-bottom:0.85rem;">
                        <label class="form-label">Tên đăng nhập (userName)</label>
                        <input type="text" id="login-user" class="form-control" placeholder="khachhang1 / nhanvien1 / admin" required>
                    </div>
                    <div class="form-group" style="margin-bottom:1rem;">
                        <label class="form-label">Mật khẩu (matKhau)</label>
                        <input type="password" id="login-pass" class="form-control" placeholder="Nhập mật khẩu..." required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width:100%;padding:0.65rem;">
                        <i class="fa-solid fa-right-to-bracket"></i> Đăng nhập
                    </button>

                    <div style="margin-top:1rem;padding:0.75rem;background:var(--bg-subtle);border-radius:var(--radius-sm);font-size:0.8rem;">
                        <strong style="display:block;margin-bottom:0.35rem;color:var(--navy-900);">Tài khoản mẫu (ApplicationInitConfig):</strong>
                        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                            <button type="button" class="btn btn-outline btn-sm" data-fill="admin|admin">ADMIN (admin)</button>
                            <button type="button" class="btn btn-outline btn-sm" data-fill="nhanvien1|password123">STAFF (nhanvien1)</button>
                            <button type="button" class="btn btn-outline btn-sm" data-fill="khachhang1|password123">USER (khachhang1)</button>
                        </div>
                    </div>
                </form>

                <!-- REGISTER FORM -->
                <form id="register-form" style="display:none;">
                    <div class="form-grid">
                        <div class="form-group full">
                            <label class="form-label">Họ và tên *</label>
                            <input type="text" id="reg-name" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Tên đăng nhập *</label>
                            <input type="text" id="reg-user" class="form-control" minlength="3" pattern="[a-zA-Z0-9]+" required>
                            <span class="form-hint">Tối thiểu 3 ký tự, chỉ chữ và số</span>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Mật khẩu *</label>
                            <input type="password" id="reg-pass" class="form-control" minlength="8" required>
                            <span class="form-hint">≥ 8 ký tự, ít nhất 1 chữ hoa &amp; 1 chữ số</span>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Email *</label>
                            <input type="email" id="reg-email" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Số điện thoại *</label>
                            <input type="tel" id="reg-phone" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Tỉnh / Thành phố *</label>
                            <select id="reg-tinh" class="form-select">
                                <option value="">— Chọn Tỉnh/TP —</option>
                                ${state.provinces
                                    .map((t) => `<option value="${t.maTinh}">${escapeHtml(t.tenTinh)}</option>`)
                                    .join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Quận / Huyện *</label>
                            <select id="reg-qh" class="form-select" required>
                                <option value="">— Chọn Quận/Huyện —</option>
                                ${state.districts
                                    .map((q) => `<option value="${q.maQuanHuyen}">${escapeHtml(q.tenQuanHuyen)}</option>`)
                                    .join('')}
                            </select>
                        </div>
                        <div class="form-group full">
                            <label class="form-label">Địa chỉ chi tiết *</label>
                            <input type="text" id="reg-addr" class="form-control" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-accent" style="width:100%;margin-top:1rem;padding:0.65rem;">
                        <i class="fa-solid fa-user-plus"></i> Tạo tài khoản mới
                    </button>
                </form>
            </div>

            <!-- JWT SESSION TOOLS -->
            <div class="card-box">
                <h3 style="margin:0 0 0.5rem;font-family:var(--font-serif);color:var(--navy-900);">Quản lý phiên JWT (/auth)</h3>
                <p style="margin:0 0 0.9rem;font-size:0.86rem;color:var(--text-secondary);">
                    Kiểm tra tính hợp lệ, làm mới hoặc thu hồi token trực tiếp qua các endpoint xác thực.
                </p>

                <div class="form-group" style="margin-bottom:0.85rem;">
                    <label class="form-label">Token hiện tại</label>
                    <textarea id="jwt-display" class="form-control" rows="4" readonly style="font-family:var(--font-mono);font-size:0.76rem;">${escapeHtml(state.token || '(Chưa đăng nhập)')}</textarea>
                </div>

                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.85rem;">
                    <button type="button" class="btn btn-outline btn-sm" id="btn-introspect" ${state.token ? '' : 'disabled'}>
                        <i class="fa-solid fa-shield-halved"></i> Introspect
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" id="btn-refresh-token" ${state.token ? '' : 'disabled'}>
                        <i class="fa-solid fa-arrows-rotate"></i> Refresh Token
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" id="btn-logout-token" ${state.token ? '' : 'disabled'}>
                        <i class="fa-solid fa-right-from-bracket"></i> Logout
                    </button>
                </div>

                <div id="jwt-tool-result"></div>
            </div>
        </div>
    `);

    // Tab switching
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-btn-login');
    const tabReg = document.getElementById('tab-btn-register');

    tabLogin.addEventListener('click', () => {
        loginForm.style.display = 'block';
        regForm.style.display = 'none';
        tabLogin.className = 'btn btn-primary btn-sm';
        tabReg.className = 'btn btn-outline btn-sm';
    });

    tabReg.addEventListener('click', () => {
        loginForm.style.display = 'none';
        regForm.style.display = 'block';
        tabReg.className = 'btn btn-primary btn-sm';
        tabLogin.className = 'btn btn-outline btn-sm';
    });

    // Quick fill demo buttons
    document.querySelectorAll('[data-fill]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const [u, p] = btn.getAttribute('data-fill').split('|');
            document.getElementById('login-user').value = u;
            document.getElementById('login-pass').value = p;
        });
    });

    // Cascading district filter
    document.getElementById('reg-tinh').addEventListener('change', (e) => {
        const maTinh = e.target.value;
        const filtered = maTinh
            ? state.districts.filter((q) => String(q.tinh?.maTinh ?? q.maTinh) === String(maTinh))
            : state.districts;
        document.getElementById('reg-qh').innerHTML =
            `<option value="">— Chọn Quận/Huyện —</option>` +
            filtered.map((q) => `<option value="${q.maQuanHuyen}">${escapeHtml(q.tenQuanHuyen)}</option>`).join('');
    });

    // Login handler: POST /auth/token
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const u = document.getElementById('login-user').value.trim();
        const p = document.getElementById('login-pass').value;
        try {
            const res = await AuthAPI.login(u, p);
            const jwt = res?.result?.token;
            if (!jwt) throw new Error('Không nhận được token từ máy chủ.');
            setToken(jwt);
            showToast('Đăng nhập thành công!', 'success');
            if (onAuthSuccess) await onAuthSuccess();
            navigate('/sach');
        } catch (err) {
            showToast(`Đăng nhập thất bại: ${err.message}`, 'error');
        }
    });

    // Register handler: POST /kh
    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            hoTen: document.getElementById('reg-name').value.trim(),
            userName: document.getElementById('reg-user').value.trim(),
            matKhau: document.getElementById('reg-pass').value,
            email: document.getElementById('reg-email').value.trim(),
            soDT: document.getElementById('reg-phone').value.trim(),
            diaChi: document.getElementById('reg-addr').value.trim(),
            maQuanHuyen: Number(document.getElementById('reg-qh').value),
        };
        try {
            await KhachHangAPI.register(payload);
            showToast('Đăng ký tài khoản thành công! Vui lòng đăng nhập.', 'success');
            document.getElementById('login-user').value = payload.userName;
            document.getElementById('login-pass').value = '';
            tabLogin.click();
        } catch (err) {
            showToast(`Đăng ký thất bại: ${err.message}`, 'error');
        }
    });

    // JWT tools
    const resultBox = document.getElementById('jwt-tool-result');

    document.getElementById('btn-introspect')?.addEventListener('click', async () => {
        try {
            const res = await AuthAPI.introspect(state.token);
            const valid = res?.result?.valid;
            resultBox.innerHTML = `<div class="alert-box ${valid ? 'alert-success' : 'alert-danger'}">
                <code>POST /auth/introspect</code> → <strong>valid = ${String(valid)}</strong>
            </div>`;
        } catch (err) {
            resultBox.innerHTML = `<div class="alert-box alert-danger">${escapeHtml(err.message)}</div>`;
        }
    });

    document.getElementById('btn-refresh-token')?.addEventListener('click', async () => {
        try {
            const res = await AuthAPI.refresh(state.token);
            const newJwt = res?.result?.token;
            if (newJwt) {
                setToken(newJwt);
                document.getElementById('jwt-display').value = newJwt;
                resultBox.innerHTML = `<div class="alert-box alert-success">Đã làm mới token thành công qua <code>POST /auth/refresh</code>.</div>`;
                showToast('Làm mới token thành công!', 'success');
            }
        } catch (err) {
            resultBox.innerHTML = `<div class="alert-box alert-danger">Làm mới thất bại: ${escapeHtml(err.message)}</div>`;
        }
    });

    document.getElementById('btn-logout-token')?.addEventListener('click', async () => {
        try {
            await AuthAPI.logout(state.token);
        } catch (err) {
            showToast(`Cảnh báo logout API: ${err.message}`, 'warning');
        }
        setToken(null);
        if (onAuthSuccess) await onAuthSuccess();
        showToast('Đã đăng xuất khỏi hệ thống.', 'info');
        renderAuthPage(onAuthSuccess);
    });
}
