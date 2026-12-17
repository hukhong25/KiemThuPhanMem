import { LoaiSachAPI } from '../../api/loai-sach.api.js';
import { TacGiaAPI } from '../../api/tac-gia.api.js';
import { escapeHtml } from '../../config.js';
import { renderEndpointPills, openModal, closeModal, showToast } from '../../core/ui.js';

export async function renderLoaiSachTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Thể loại sách</h2>
                <p class="page-subtitle">Danh mục phân loại đầu sách</p>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                ${renderEndpointPills([
                    { method: 'GET/POST', path: '/loai-sach' },
                    { method: 'PUT/DELETE', path: '/loai-sach/{id}' },
                ])}
                <button class="btn btn-primary btn-sm" id="btn-new-cat"><i class="fa-solid fa-plus"></i> Thêm thể loại</button>
            </div>
        </div>
        <div id="admin-cat-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;

    document.getElementById('btn-new-cat').addEventListener('click', () => openCatModal(null, container));
    await loadCatTable(container);
}

async function loadCatTable(container) {
    const wrap = document.getElementById('admin-cat-wrap');
    try {
        const res = await LoaiSachAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Tên thể loại</th><th>Mô tả</th><th style="text-align:right;">Thao tác</th></tr></thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (c) => `
                                    <tr>
                                        <td><strong>#${c.maLoai}</strong></td>
                                        <td><strong>${escapeHtml(c.tenLoai)}</strong></td>
                                        <td>${escapeHtml(c.moTa || '—')}</td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            <button class="btn btn-outline btn-sm" data-edit-cat="${c.maLoai}"><i class="fa-solid fa-pen"></i></button>
                                            <button class="btn btn-danger btn-sm" data-del-cat="${c.maLoai}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="4" style="text-align:center;">Chưa có thể loại nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-edit-cat]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = list.find((x) => String(x.maLoai) === btn.getAttribute('data-edit-cat'));
                openCatModal(item, container);
            });
        });

        wrap.querySelectorAll('[data-del-cat]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-cat');
                if (!confirm(`Xóa thể loại #${id}?`)) return;
                try {
                    await LoaiSachAPI.remove(id);
                    showToast('Đã xóa thể loại!', 'success');
                    await loadCatTable(container);
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">${escapeHtml(err.message)}</div>`;
    }
}

function openCatModal(item, container) {
    const isEdit = Boolean(item);
    openModal({
        title: isEdit ? `Sửa thể loại #${item.maLoai}` : 'Thêm thể loại sách mới',
        bodyHtml: `
            <form id="cat-modal-form">
                <div class="form-group" style="margin-bottom:0.85rem;">
                    <label class="form-label">Tên thể loại *</label>
                    <input type="text" id="mc-ten" class="form-control" value="${escapeHtml(item?.tenLoai || '')}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Mô tả</label>
                    <textarea id="mc-mota" class="form-control" rows="3">${escapeHtml(item?.moTa || '')}</textarea>
                </div>
            </form>`,
        footerHtml: `
            <button class="btn btn-outline" id="mc-cancel">Hủy</button>
            <button class="btn btn-primary" id="mc-save">Lưu</button>`,
    });
    document.getElementById('mc-cancel').addEventListener('click', closeModal);
    document.getElementById('mc-save').addEventListener('click', async () => {
        const form = document.getElementById('cat-modal-form');
        if (!form.reportValidity()) return;
        const payload = {
            tenLoai: document.getElementById('mc-ten').value.trim(),
            moTa: document.getElementById('mc-mota').value.trim(),
        };
        try {
            if (isEdit) await LoaiSachAPI.update(item.maLoai, payload);
            else await LoaiSachAPI.create(payload);
            showToast('Lưu thể loại thành công!', 'success');
            closeModal();
            await loadCatTable(container);
        } catch (err) {
            showToast(`Lỗi lưu thể loại: ${err.message}`, 'error');
        }
    });
}

export async function renderTacGiaTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Tác giả</h2>
                <p class="page-subtitle">Danh sách tác giả liên kết với kho sách</p>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                ${renderEndpointPills([
                    { method: 'GET/POST', path: '/tac-gia' },
                    { method: 'PUT/DELETE', path: '/tac-gia/{id}' },
                ])}
                <button class="btn btn-primary btn-sm" id="btn-new-author"><i class="fa-solid fa-plus"></i> Thêm tác giả</button>
            </div>
        </div>
        <div id="admin-author-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;

    document.getElementById('btn-new-author').addEventListener('click', () => openAuthorModal(null, container));
    await loadAuthorTable(container);
}

async function loadAuthorTable(container) {
    const wrap = document.getElementById('admin-author-wrap');
    try {
        const res = await TacGiaAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Tên tác giả</th><th style="text-align:right;">Thao tác</th></tr></thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (a) => `
                                    <tr>
                                        <td><strong>#${a.maTG}</strong></td>
                                        <td><strong>${escapeHtml(a.tenTG)}</strong></td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            <button class="btn btn-outline btn-sm" data-edit-au="${a.maTG}"><i class="fa-solid fa-pen"></i></button>
                                            <button class="btn btn-danger btn-sm" data-del-au="${a.maTG}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="3" style="text-align:center;">Chưa có tác giả nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-edit-au]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = list.find((x) => String(x.maTG) === btn.getAttribute('data-edit-au'));
                openAuthorModal(item, container);
            });
        });

        wrap.querySelectorAll('[data-del-au]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-au');
                if (!confirm(`Xóa tác giả #${id}?`)) return;
                try {
                    await TacGiaAPI.remove(id);
                    showToast('Đã xóa tác giả!', 'success');
                    await loadAuthorTable(container);
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">${escapeHtml(err.message)}</div>`;
    }
}

function openAuthorModal(item, container) {
    const isEdit = Boolean(item);
    openModal({
        title: isEdit ? `Cập nhật tác giả #${item.maTG}` : 'Thêm tác giả mới',
        bodyHtml: `
            <form id="au-modal-form">
                <div class="form-group">
                    <label class="form-label">Tên tác giả (tenTG) *</label>
                    <input type="text" id="ma-ten" class="form-control" value="${escapeHtml(item?.tenTG || '')}" required>
                </div>
            </form>`,
        footerHtml: `
            <button class="btn btn-outline" id="ma-cancel">Hủy</button>
            <button class="btn btn-primary" id="ma-save">Lưu</button>`,
    });
    document.getElementById('ma-cancel').addEventListener('click', closeModal);
    document.getElementById('ma-save').addEventListener('click', async () => {
        const form = document.getElementById('au-modal-form');
        if (!form.reportValidity()) return;
        const tenTG = document.getElementById('ma-ten').value.trim();
        try {
            if (isEdit) await TacGiaAPI.update(item.maTG, { tenTG });
            else await TacGiaAPI.create({ tenTG });
            showToast('Lưu tác giả thành công!', 'success');
            closeModal();
            await loadAuthorTable(container);
        } catch (err) {
            showToast(`Lỗi lưu tác giả: ${err.message}`, 'error');
        }
    });
}
