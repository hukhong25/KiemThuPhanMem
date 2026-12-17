import { state, isAdminOrStaff } from '../../core/state.js';
import { navigate } from '../../core/router.js';
import { setAppContent } from '../../core/ui.js';
import { renderThongKeTab } from './thong-ke.tab.js';
import { renderAdminSachTab } from './sach.tab.js';
import { renderLoaiSachTab, renderTacGiaTab } from './danh-muc.tab.js';
import { renderAdminDonHangTab } from './don-hang.tab.js';
import { renderAdminGiamGiaTab } from './giam-gia.tab.js';
import { renderAdminKhachHangTab, renderAdminNhanVienTab } from './tai-khoan.tab.js';
import { renderAdminDanhGiaTab, renderAdminDiaChiTab } from './danh-gia-diachi.tab.js';

const ADMIN_TABS = [
    { key: 'baocao_doanhthu', label: 'Thống kê & Báo cáo', ep: '/baocao_doanhthu', icon: 'fa-chart-column', render: renderThongKeTab },
    { key: 'sach', label: 'Quản lý Sách', ep: '/sach', icon: 'fa-book', render: renderAdminSachTab },
    { key: 'loai-sach', label: 'Thể loại sách', ep: '/loai-sach', icon: 'fa-tags', render: renderLoaiSachTab },
    { key: 'tac-gia', label: 'Tác giả', ep: '/tac-gia', icon: 'fa-feather', render: renderTacGiaTab },
    { key: 'don-hang', label: 'Đơn hàng', ep: '/don-hang', icon: 'fa-truck-fast', render: renderAdminDonHangTab },
    { key: 'giam-gia', label: 'Mã giảm giá', ep: '/giam-gia', icon: 'fa-ticket', render: renderAdminGiamGiaTab },
    { key: 'kh', label: 'Khách hàng', ep: '/kh', icon: 'fa-users', render: renderAdminKhachHangTab },
    { key: 'nv', label: 'Nhân viên', ep: '/nv', icon: 'fa-user-tie', render: renderAdminNhanVienTab },
    { key: 'danh_gia', label: 'Đánh giá', ep: '/danh_gia', icon: 'fa-star-half-stroke', render: renderAdminDanhGiaTab },
    { key: 'dia-chi', label: 'Tỉnh & Quận/Huyện', ep: '/tinh, /quan-huyen', icon: 'fa-map-location-dot', render: renderAdminDiaChiTab },
];

export async function renderAdminPage(params) {
    if (!state.token) {
        setAppContent(`
            <div class="card-box empty-state">
                <i class="fa-solid fa-shield-halved"></i>
                <h3>Yêu cầu đăng nhập Quản trị</h3>
                <p>Đăng nhập bằng tài khoản ADMIN hoặc STAFF để truy cập khu vực quản trị.</p>
                <button class="btn btn-primary" id="adm-go-login">Đăng nhập</button>
            </div>
        `);
        document.getElementById('adm-go-login').addEventListener('click', () => navigate('/auth'));
        return;
    }

    const activeKey = params?.tab || 'baocao_doanhthu';
    const currentTab = ADMIN_TABS.find((t) => t.key === activeKey) || ADMIN_TABS[0];

    const warningBanner = !isAdminOrStaff()
        ? `<div class="alert-box alert-warning">
               <strong>Cảnh báo phân quyền:</strong> Bạn đang đăng nhập với vai trò <code>${state.user?.role || 'USER'}</code>.
               Hệ thống vẫn mở giao diện để phục vụ kiểm thử RBAC phía server (các API quản trị hợp chuẩn phải trả 403).
           </div>`
        : '';

    setAppContent(`
        ${warningBanner}
        <div class="admin-shell">
            <aside class="admin-sidebar">
                <div class="admin-sidebar-title">Quản trị theo Endpoint</div>
                ${ADMIN_TABS.map(
                    (t) => `
                    <button class="admin-nav-btn ${t.key === currentTab.key ? 'active' : ''}" data-admin-tab="${t.key}">
                        <span><i class="fa-solid ${t.icon}" style="width:18px;"></i> ${t.label}</span>
                        <span class="admin-nav-ep">${t.ep}</span>
                    </button>`
                ).join('')}
            </aside>
            <section id="admin-tab-outlet"></section>
        </div>
    `);

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
        btn.addEventListener('click', () => navigate(`/admin/${btn.getAttribute('data-admin-tab')}`));
    });

    const outlet = document.getElementById('admin-tab-outlet');
    await currentTab.render(outlet);
}
