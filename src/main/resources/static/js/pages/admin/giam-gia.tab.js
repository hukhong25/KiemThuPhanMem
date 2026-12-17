import { GiamGiaAPI } from '../../api/giam-gia.api.js';
import { formatMoney, formatDate, escapeHtml } from '../../config.js';
import { renderEndpointPills, openModal, closeModal, showToast } from '../../core/ui.js';

export async function renderAdminGiamGiaTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Mã giảm giá</h2>
                <p class="page-subtitle">Tạo và điều chỉnh chương trình chiết khấu</p>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                ${renderEndpointPills([
                    { method: 'GET/POST', path: '/giam-gia' },
                    { method: 'PUT/DELETE', path: '/giam-gia/{id}' },
                ])}
                <button class="btn btn-primary btn-sm" id="btn-new-gg"><i class="fa-solid fa-plus"></i> Tạo mã giảm giá</button>
            </div>
        </div>
        <div id="admin-gg-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;

    document.getElementById('btn-new-gg').addEventListener('click', () => openVoucherModal(null));
    await loadVoucherTable();
}

async function loadVoucherTable() {
    const wrap = document.getElementById('admin-gg-wrap');
    try {
        const res = await GiamGiaAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã</th>
                            <th>Chiết khấu</th>
                            <th>Đơn tối thiểu</th>
                            <th>Hiệu lực</th>
                            <th>Mô tả</th>
                            <th style="text-align:right;">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (v) => `
                                    <tr>
                                        <td><strong>#${v.maGiamGia}</strong></td>
                                        <td><strong style="color:var(--accent-600);">${v.chietKhau}%</strong></td>
                                        <td>${formatMoney(v.donHangToiThieu)}</td>
                                        <td>${formatDate(v.ngayBatDau)} → ${formatDate(v.ngayKetThuc)}</td>
                                        <td>${escapeHtml(v.moTa || '—')}</td>
                                        <td style="text-align:right;white-space:nowrap;">
                                            <button class="btn btn-outline btn-sm" data-edit-gg="${v.maGiamGia}"><i class="fa-solid fa-pen"></i></button>
                                            <button class="btn btn-danger btn-sm" data-del-gg="${v.maGiamGia}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="6" style="text-align:center;">Chưa có mã giảm giá nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-edit-gg]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = list.find((x) => String(x.maGiamGia) === btn.getAttribute('data-edit-gg'));
                openVoucherModal(item);
            });
        });

        wrap.querySelectorAll('[data-del-gg]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-gg');
                if (!confirm(`Xóa mã giảm giá #${id}?`)) return;
                try {
                    await GiamGiaAPI.remove(id);
                    showToast('Đã xóa mã giảm giá!', 'success');
                    await loadVoucherTable();
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">${escapeHtml(err.message)}</div>`;
    }
}

function openVoucherModal(item) {
    const isEdit = Boolean(item);
    const today = new Date().toISOString().slice(0, 10);
    openModal({
        title: isEdit ? `Cập nhật mã giảm giá #${item.maGiamGia}` : 'Tạo mã giảm giá mới',
        bodyHtml: `
            <form id="gg-modal-form" class="form-grid">
                <div class="form-group">
                    <label class="form-label">Chiết khấu (%) *</label>
                    <input type="number" id="mg-ck" class="form-control" value="${item?.chietKhau ?? 10}" min="0" max="100" step="0.5" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Đơn hàng tối thiểu (VND) *</label>
                    <input type="number" id="mg-min" class="form-control" value="${item?.donHangToiThieu ?? 100000}" min="0" step="10000" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Ngày bắt đầu *</label>
                    <input type="date" id="mg-start" class="form-control" value="${escapeHtml(item?.ngayBatDau || today)}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Ngày kết thúc *</label>
                    <input type="date" id="mg-end" class="form-control" value="${escapeHtml(item?.ngayKetThuc || today)}" required>
                </div>
                <div class="form-group full">
                    <label class="form-label">Mô tả</label>
                    <input type="text" id="mg-mota" class="form-control" value="${escapeHtml(item?.moTa || '')}">
                </div>
            </form>`,
        footerHtml: `
            <button class="btn btn-outline" id="mg-cancel">Hủy</button>
            <button class="btn btn-primary" id="mg-save">Lưu</button>`,
    });

    document.getElementById('mg-cancel').addEventListener('click', closeModal);
    document.getElementById('mg-save').addEventListener('click', async () => {
        const form = document.getElementById('gg-modal-form');
        if (!form.reportValidity()) return;
        const payload = {
            chietKhau: Number(document.getElementById('mg-ck').value),
            donHangToiThieu: Number(document.getElementById('mg-min').value),
            ngayBatDau: document.getElementById('mg-start').value,
            ngayKetThuc: document.getElementById('mg-end').value,
            moTa: document.getElementById('mg-mota').value.trim(),
        };
        try {
            if (isEdit) await GiamGiaAPI.update(item.maGiamGia, payload);
            else await GiamGiaAPI.create(payload);
            showToast('Lưu mã giảm giá thành công!', 'success');
            closeModal();
            await loadVoucherTable();
        } catch (err) {
            showToast(`Lỗi lưu mã giảm giá: ${err.message}`, 'error');
        }
    });
}
