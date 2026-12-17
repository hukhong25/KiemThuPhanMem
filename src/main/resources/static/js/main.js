import { AuthAPI } from './api/auth.api.js';
import { KhachHangAPI } from './api/khach-hang.api.js';
import { NhanVienAPI } from './api/nhan-vien.api.js';
import { GioHangAPI } from './api/gio-hang.api.js';
import { state, setToken, setUser, setCart, subscribeState, isAdminOrStaff } from './core/state.js';
import { subscribeApiLogs, clearApiLogs } from './core/http.js';
import { registerRoute, startRouter, navigate } from './core/router.js';
import { closeModal, showToast } from './core/ui.js';
import { escapeHtml } from './config.js';

import { renderSachPage } from './pages/sach.page.js';
import { renderSachDetailPage } from './pages/sach-detail.page.js';
import { renderGioHangPage } from './pages/gio-hang.page.js';
import { renderDonHangPage } from './pages/don-hang.page.js';
import { renderGiamGiaPage } from './pages/giam-gia.page.js';
import { renderAuthPage } from './pages/auth.page.js';
import { renderKhachHangPage } from './pages/khach-hang.page.js';
import { renderAdminPage } from './pages/admin/admin.shell.js';

// ==================== AUTH BOOTSTRAP ====================
async function syncAuthSession() {
    if (!state.token) {
        setUser(null);
        setCart(null);
        return;
    }

    // 1. Thử lấy thông tin qua /kh/myInfo
    try {
        const res = await KhachHangAPI.getMyInfo();
        if (res?.result) {
            const raw = res.result;
            const roles = raw.roles ? Array.from(raw.roles) : [];
            const role = resolveRole(roles, raw.userName);
            setUser({
                id: raw.maKH,
                userName: raw.userName,
                hoTen: raw.hoTen || raw.userName,
                role,
                roles,
                accountType: 'KH',
                raw,
            });
            await refreshCartBadge();
            return;
        }
    } catch {
        // Không phải khách hàng, thử endpoint nhân viên /nv/myInfo
    }

    // 2. Thử lấy thông tin qua /nv/myInfo
    try {
        const res = await NhanVienAPI.getMyInfo();
        if (res?.result) {
            const raw = res.result;
            const roles = raw.roles ? Array.from(raw.roles) : [];
            const role = resolveRole(roles, raw.tenDangNhap);
            setUser({
                id: raw.maNV,
                userName: raw.tenDangNhap,
                hoTen: raw.hoTen || raw.tenDangNhap,
                role,
                roles,
                accountType: 'NV',
                raw,
            });
            return;
        }
    } catch {
        // Token hết hạn hoặc không hợp lệ
        setToken(null);
        setUser(null);
        setCart(null);
    }
}

function resolveRole(roles, username) {
    if (roles.includes('ADMIN') || roles.includes('ROLE_ADMIN') || username === 'admin') return 'ADMIN';
    if (roles.includes('STAFF') || roles.includes('ROLE_STAFF')) return 'STAFF';
    return 'USER';
}

async function refreshCartBadge() {
    try {
        const res = await GioHangAPI.getMyCart();
        setCart(res?.result || null);
    } catch {
        setCart(null);
    }
}

// ==================== NAVBAR SYNC ====================
function renderNavbar() {
    const authBox = document.getElementById('nav-auth-area');
    const cartBadge = document.getElementById('nav-cart-badge');
    const adminNav = document.getElementById('nav-admin-link');

    if (cartBadge) {
        cartBadge.textContent = String(state.cartCount || 0);
        cartBadge.style.display = state.cartCount > 0 ? 'inline-flex' : 'none';
    }

    if (adminNav) {
        adminNav.style.display = isAdminOrStaff() ? 'inline-flex' : 'none';
    }

    if (!authBox) return;

    if (!state.user) {
        authBox.innerHTML = `
            <a href="#/auth" class="btn btn-accent btn-sm">
                <i class="fa-solid fa-right-to-bracket"></i> Đăng nhập / Đăng ký
            </a>
        `;
    } else {
        const roleCls = `role-${(state.user.role || 'user').toLowerCase()}`;
        authBox.innerHTML = `
            <a href="#/kh" class="user-pill" title="Hồ sơ cá nhân">
                <i class="fa-regular fa-circle-user"></i>
                <span>${escapeHtml(state.user.hoTen)}</span>
                <span class="role-badge ${roleCls}">${escapeHtml(state.user.role)}</span>
            </a>
            <button class="nav-item-link" id="btn-nav-logout" title="Đăng xuất (POST /auth/logout)">
                <i class="fa-solid fa-right-from-bracket"></i>
            </button>
        `;
        document.getElementById('btn-nav-logout')?.addEventListener('click', async () => {
            if (state.token) {
                try {
                    await AuthAPI.logout(state.token);
                } catch {}
            }
            setToken(null);
            setUser(null);
            setCart(null);
            showToast('Đã đăng xuất khỏi hệ thống.', 'info');
            navigate('/sach');
        });
    }
}

// ==================== API INSPECTOR DRAWER ====================
function setupApiInspector() {
    const toggleBtn = document.getElementById('inspector-toggle');
    const drawer = document.getElementById('inspector-drawer');
    const clearBtn = document.getElementById('inspector-clear');
    const listEl = document.getElementById('inspector-list');
    const countEl = document.getElementById('inspector-count');

    toggleBtn?.addEventListener('click', () => drawer.classList.toggle('open'));
    clearBtn?.addEventListener('click', () => clearApiLogs());

    subscribeApiLogs((logs) => {
        if (countEl) countEl.textContent = String(logs.length);
        if (!listEl) return;
        if (!logs.length) {
            listEl.innerHTML = `<div style="padding:0.75rem;color:#94a3b8;text-align:center;">Chưa có request nào được gửi.</div>`;
            return;
        }
        listEl.innerHTML = logs
            .map((l) => {
                const stCls =
                    typeof l.status === 'number'
                        ? l.status < 300
                            ? 'status-2xx'
                            : l.status < 500
                              ? 'status-4xx'
                              : 'status-5xx'
                        : 'status-5xx';
                const mCls = `ep-${l.method.toLowerCase()}`;
                return `
                    <div class="inspector-row">
                        <div style="display:flex;align-items:center;gap:0.45rem;overflow:hidden;">
                            <span class="ep-method ${mCls}">${escapeHtml(l.method)}</span>
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(l.endpoint)}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:0.55rem;white-space:nowrap;">
                            <span class="${stCls}">${escapeHtml(String(l.status))}</span>
                            <span style="color:#94a3b8;">${l.duration}ms</span>
                        </div>
                    </div>`;
            })
            .join('');
    });
}

// ==================== ROUTE REGISTRATION ====================
function setupRoutes() {
    registerRoute('/sach', () => renderSachPage());
    registerRoute('/sach/:id', (params) => renderSachDetailPage(params));
    registerRoute('/gh', () => renderGioHangPage());
    registerRoute('/don-hang', () => renderDonHangPage());
    registerRoute('/giam-gia', () => renderGiamGiaPage());
    registerRoute('/auth', () => renderAuthPage(syncAuthSession));
    registerRoute('/kh', () => renderKhachHangPage(syncAuthSession));
    registerRoute('/admin', () => renderAdminPage({ tab: 'baocao_doanhthu' }));
    registerRoute('/admin/:tab', (params) => renderAdminPage(params));
}

// ==================== BOOTSTRAP ====================
document.addEventListener('DOMContentLoaded', async () => {
    // Modal close bindings
    document.getElementById('modal-close-x')?.addEventListener('click', closeModal);
    document.getElementById('app-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'app-modal') closeModal();
    });

    subscribeState(renderNavbar);
    setupApiInspector();
    setupRoutes();

    await syncAuthSession();
    renderNavbar();
    startRouter();
});
