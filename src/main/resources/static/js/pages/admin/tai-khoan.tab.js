import { KhachHangAPI } from '../../api/khach-hang.api.js';
import { NhanVienAPI } from '../../api/nhan-vien.api.js';
import { escapeHtml } from '../../config.js';
import { renderEndpointPills, openModal, closeModal, showToast } from '../../core/ui.js';

export async function renderAdminKhachHangTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Khách hàng</h2>
                <p class="page-subtitle">Danh sách tài khoản khách hàng đăng ký trên hệ thống</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/kh' },
                { method: 'GET', path: '/kh/{maKH}' },
                { method: 'DELETE', path: '/kh/{maKH}' },
            ])}
        </div>
        <div id="admin-kh-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;
    await loadKhTable();
}

async function loadKhTable() {
    const wrap = document.getElementById('admin-kh-wrap');
    try {
        const res = await KhachHangAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã KH</th>
                            <th>Họ tên / Username</th>
                            <th>Email &amp; SĐT</th>
                            <th>Địa chỉ</th>
                            <th>Vai trò</th>
                            <th style="text-align:right;">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (k) => `
                                    <tr>
                                        <td><code style="font-size:0.78rem;">${escapeHtml(k.maKH)}</code></td>
                                        <td>
                                            <div><strong>${escapeHtml(k.hoTen || '—')}</strong></div>
                                            <div style="font-size:0.78rem;color:var(--text-muted);">@${escapeHtml(k.userName)}</div>
                                        </td>
                                        <td>
                                            <div>${escapeHtml(k.email || '—')}</div>
                                            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(k.soDT || '—')}</div>
                                        </td>
                                        <td>${escapeHtml([k.diaChi, k.tenQuanHuyen, k.tenTinh].filter(Boolean).join(', ') || '—')}</td>
                                        <td>${escapeHtml((k.roles || []).join(', '))}</td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            <button class="btn btn-outline btn-sm" data-view-kh="${escapeHtml(k.maKH)}"><i class="fa-solid fa-eye"></i></button>
                                            <button class="btn btn-danger btn-sm" data-del-kh="${escapeHtml(k.maKH)}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="6" style="text-align:center;">Chưa có khách hàng nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-view-kh]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-view-kh');
                try {
                    const r = await KhachHangAPI.getById(id);
                    openModal({
                        title: `Chi tiết Khách hàng (GET /kh/${id})`,
                        bodyHtml: `<pre style="background:var(--bg-subtle);padding:0.85rem;border-radius:6px;overflow:auto;font-size:0.78rem;margin:0;">${escapeHtml(JSON.stringify(r?.result, null, 2))}</pre>`,
                    });
                } catch (err) {
                    showToast(err.message, 'error');
                }
            });
        });

        wrap.querySelectorAll('[data-del-kh]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-kh');
                if (!confirm(`Xác nhận xóa khách hàng ${id}?`)) return;
                try {
                    await KhachHangAPI.remove(id);
                    showToast('Đã xóa khách hàng!', 'success');
                    await loadKhTable();
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">Lỗi tải danh sách khách hàng (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}</div>`;
    }
}

export async function renderAdminNhanVienTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Nhân viên</h2>
                <p class="page-subtitle">Chỉ Quản trị viên (ADMIN) mới có quyền thêm, sửa, xóa nhân viên</p>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                ${renderEndpointPills([
                    { method: 'GET/POST', path: '/nv' },
                    { method: 'PUT/DELETE', path: '/nv/{maNV}' },
                ])}
                <button class="btn btn-primary btn-sm" id="btn-new-nv"><i class="fa-solid fa-user-plus"></i> Thêm nhân viên</button>
            </div>
        </div>
        <div id="admin-nv-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;
    document.getElementById('btn-new-nv').addEventListener('click', () => openNvModal(null));
    await loadNvTable();
}

async function loadNvTable() {
    const wrap = document.getElementById('admin-nv-wrap');
    try {
        const res = await NhanVienAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã NV</th>
                            <th>Tên đăng nhập</th>
                            <th>Họ tên</th>
                            <th>Số CCCD</th>
                            <th>Vai trò</th>
                            <th style="text-align:right;">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (n) => `
                                    <tr>
                                        <td><strong>#${escapeHtml(n.maNV)}</strong></td>
                                        <td><code>${escapeHtml(n.tenDangNhap)}</code></td>
                                        <td><strong>${escapeHtml(n.hoTen || '—')}</strong></td>
                                        <td>${escapeHtml(n.soCCCD || '—')}</td>
                                        <td>${escapeHtml((n.roles || []).join(', '))}</td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            <button class="btn btn-outline btn-sm" data-edit-nv="${escapeHtml(n.maNV)}"><i class="fa-solid fa-pen"></i></button>
                                            <button class="btn btn-danger btn-sm" data-del-nv="${escapeHtml(n.maNV)}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="6" style="text-align:center;">Chưa có nhân viên nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-edit-nv]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = list.find((x) => String(x.maNV) === btn.getAttribute('data-edit-nv'));
                openNvModal(item);
            });
        });

        wrap.querySelectorAll('[data-del-nv]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-nv');
                if (!confirm(`Xóa nhân viên #${id}?`)) return;
                try {
                    await NhanVienAPI.remove(id);
                    showToast('Đã xóa nhân viên!', 'success');
                    await loadNvTable();
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">Không có quyền hoặc lỗi tải nhân viên (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}</div>`;
    }
}

function openNvModal(item) {
    const isEdit = Boolean(item);
    openModal({
        title: isEdit ? `Cập nhật nhân viên #${item.maNV}` : 'Tạo tài khoản nhân viên mới',
        bodyHtml: `
            <form id="nv-modal-form" class="form-grid">
                <div class="form-group ${isEdit ? 'full' : ''}">
                    <label class="form-label">Tên đăng nhập (tenDangNhap) *</label>
                    <input type="text" id="mn-user" class="form-control" value="${escapeHtml(item?.tenDangNhap || '')}" required>
                </div>
                <div class="form-group ${isEdit ? 'full' : ''}">
                    <label class="form-label">Mật khẩu (matKhau) *</label>
                    <input type="password" id="mn-pass" class="form-control" required>
                </div>
                ${
                    !isEdit
                        ? `
                    <div class="form-group">
                        <label class="form-label">Họ và tên *</label>
                        <input type="text" id="mn-hoten" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Số CCCD *</label>
                        <input type="text" id="mn-cccd" class="form-control" required>
                    </div>`
                        : ''
                }
            </form>`,
        footerHtml: `
            <button class="btn btn-outline" id="mn-cancel">Hủy</button>
            <button class="btn btn-primary" id="mn-save">Lưu</button>`,
    });

    document.getElementById('mn-cancel').addEventListener('click', closeModal);
    document.getElementById('mn-save').addEventListener('click', async () => {
        const form = document.getElementById('nv-modal-form');
        if (!form.reportValidity()) return;
        try {
            if (isEdit) {
                await NhanVienAPI.update(item.maNV, {
                    tenDangNhap: document.getElementById('mn-user').value.trim(),
                    matKhau: document.getElementById('mn-pass').value,
                });
            } else {
                await NhanVienAPI.create({
                    tenDangNhap: document.getElementById('mn-user').value.trim(),
                    matKhau: document.getElementById('mn-pass').value,
                    hoTen: document.getElementById('mn-hoten').value.trim(),
                    soCCCD: document.getElementById('mn-cccd').value.trim(),
                });
            }
            showToast('Lưu thông tin nhân viên thành công!', 'success');
            closeModal();
            await loadNvTable();
        } catch (err) {
            showToast(`Lỗi lưu nhân viên: ${err.message}`, 'error');
        }
    });
}
