import { SachAPI } from '../../api/sach.api.js';
import { LoaiSachAPI } from '../../api/loai-sach.api.js';
import { TacGiaAPI } from '../../api/tac-gia.api.js';
import { formatMoney, escapeHtml } from '../../config.js';
import { renderEndpointPills, openModal, closeModal, showToast } from '../../core/ui.js';

let cachedCats = [];
let cachedAuthors = [];
let cachedBooks = [];

export async function renderAdminSachTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Sách</h2>
                <p class="page-subtitle">Thêm mới, chỉnh sửa và xóa đầu sách trong hệ thống</p>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                ${renderEndpointPills([
                    { method: 'GET', path: '/sach' },
                    { method: 'POST', path: '/sach' },
                    { method: 'PUT', path: '/sach/{maSach}' },
                    { method: 'DELETE', path: '/sach/{maSach}' },
                ])}
                <button class="btn btn-primary btn-sm" id="btn-new-book"><i class="fa-solid fa-plus"></i> Thêm sách</button>
            </div>
        </div>
        <div id="admin-sach-wrap"><div class="card-box empty-state">Đang tải danh sách sách...</div></div>
    `;

    document.getElementById('btn-new-book').addEventListener('click', () => openBookFormModal(null, container));
    await loadBooksTable(container);
}

async function loadBooksTable(container) {
    const [bRes, cRes, aRes] = await Promise.allSettled([
        SachAPI.getAll(),
        LoaiSachAPI.getAll(),
        TacGiaAPI.getAll(),
    ]);

    cachedCats = cRes.status === 'fulfilled' ? cRes.value?.result || [] : [];
    cachedAuthors = aRes.status === 'fulfilled' ? aRes.value?.result || [] : [];

    const wrap = document.getElementById('admin-sach-wrap');
    if (bRes.status === 'rejected') {
        wrap.innerHTML = `<div class="alert-box alert-danger">${escapeHtml(bRes.reason?.message)}</div>`;
        return;
    }

    cachedBooks = bRes.value?.result || [];
    wrap.innerHTML = `
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tên sách</th>
                        <th>Thể loại</th>
                        <th>Tác giả</th>
                        <th style="text-align:right;">Đơn giá</th>
                        <th style="text-align:right;">Tồn kho</th>
                        <th style="text-align:right;">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    ${
                        cachedBooks.length
                            ? cachedBooks
                                  .map(
                                      (b) => `
                                <tr>
                                    <td><strong>#${b.maSach}</strong></td>
                                    <td>
                                        <div style="font-weight:600;">${escapeHtml(b.tenSach)}</div>
                                        <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(b.nhaXuatBan?.tenNXB || '')}</div>
                                    </td>
                                    <td>${escapeHtml(b.loaiSach?.tenLoai || '—')}</td>
                                    <td>${escapeHtml((b.tacGiaSet || []).map((t) => t.tenTG).join(', ') || '—')}</td>
                                    <td style="text-align:right;font-weight:600;color:var(--danger);">${formatMoney(b.donGia)}</td>
                                    <td style="text-align:right;">${b.soLuongCo ?? 0}</td>
                                    <td style="text-align:right;white-space:nowrap;">
                                        <button class="btn btn-outline btn-sm" data-edit-book="${b.maSach}"><i class="fa-solid fa-pen"></i></button>
                                        <button class="btn btn-danger btn-sm" data-del-book="${b.maSach}"><i class="fa-solid fa-trash"></i></button>
                                    </td>
                                </tr>`
                                  )
                                  .join('')
                            : `<tr><td colspan="7" style="text-align:center;">Chưa có sách nào</td></tr>`
                    }
                </tbody>
            </table>
        </div>
    `;

    wrap.querySelectorAll('[data-edit-book]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const book = cachedBooks.find((x) => String(x.maSach) === btn.getAttribute('data-edit-book'));
            openBookFormModal(book, container);
        });
    });

    wrap.querySelectorAll('[data-del-book]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-del-book');
            if (!confirm(`Xác nhận xóa sách #${id}?`)) return;
            try {
                await SachAPI.remove(id);
                showToast(`Đã xóa sách #${id}!`, 'success');
                await loadBooksTable(container);
            } catch (err) {
                showToast(`Xóa thất bại: ${err.message}`, 'error');
            }
        });
    });
}

function openBookFormModal(book, container) {
    const isEdit = Boolean(book);
    const selectedAuthorIds = new Set((book?.tacGiaSet || []).map((t) => String(t.maTG)));
    const imgCsv = Array.isArray(book?.hinhAnhs) ? book.hinhAnhs.join('\n') : '';

    openModal({
        title: isEdit ? `Cập nhật sách #${book.maSach} (PUT /sach/${book.maSach})` : 'Thêm sách mới (POST /sach)',
        bodyHtml: `
            <form id="modal-book-form" class="form-grid">
                <div class="form-group full">
                    <label class="form-label">Tên sách *</label>
                    <input type="text" id="mb-ten" class="form-control" value="${escapeHtml(book?.tenSach || '')}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Đơn giá (VND) *</label>
                    <input type="number" id="mb-gia" class="form-control" value="${book?.donGia ?? 100000}" min="0" step="1000" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Số lượng tồn *</label>
                    <input type="number" id="mb-sl" class="form-control" value="${book?.soLuongCo ?? 50}" min="0" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Đơn vị tính</label>
                    <input type="text" id="mb-dvt" class="form-control" value="${escapeHtml(book?.donViTinh || 'cuốn')}">
                </div>
                <div class="form-group">
                    <label class="form-label">Kho hàng</label>
                    <input type="text" id="mb-kho" class="form-control" value="${escapeHtml(book?.khoHang || 'Kho chính')}">
                </div>
                <div class="form-group">
                    <label class="form-label">Thể loại (loaiSach.maLoai) *</label>
                    <select id="mb-loai" class="form-select" required>
                        ${cachedCats
                            .map(
                                (c) =>
                                    `<option value="${c.maLoai}" ${String(book?.loaiSach?.maLoai) === String(c.maLoai) ? 'selected' : ''}>${escapeHtml(c.tenLoai)} (#${c.maLoai})</option>`
                            )
                            .join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Mã NXB (nhaXuatBan.maNXB) *</label>
                    <input type="number" id="mb-nxb" class="form-control" value="${book?.nhaXuatBan?.maNXB ?? 1}" min="1" required>
                    <span class="form-hint">Mặc định NXB Văn Học có mã = 1</span>
                </div>
                <div class="form-group full">
                    <label class="form-label">Tác giả (tacGiaIds — giữ Ctrl chọn nhiều)</label>
                    <select id="mb-tg" class="form-select" multiple size="4">
                        ${cachedAuthors
                            .map(
                                (a) =>
                                    `<option value="${a.maTG}" ${selectedAuthorIds.has(String(a.maTG)) ? 'selected' : ''}>${escapeHtml(a.tenTG)} (#${a.maTG})</option>`
                            )
                            .join('')}
                    </select>
                </div>
                <div class="form-group full">
                    <label class="form-label">Mô tả</label>
                    <textarea id="mb-mota" class="form-control" rows="3">${escapeHtml(book?.moTa || '')}</textarea>
                </div>
                ${
                    isEdit
                        ? `<div class="form-group full">
                               <label class="form-label">URL Hình ảnh (mỗi dòng 1 link)</label>
                               <textarea id="mb-imgs" class="form-control" rows="2" placeholder="https://...">${escapeHtml(imgCsv)}</textarea>
                           </div>`
                        : ''
                }
            </form>
        `,
        footerHtml: `
            <button type="button" class="btn btn-outline" id="mb-cancel">Hủy</button>
            <button type="button" class="btn btn-primary" id="mb-save">${isEdit ? 'Lưu cập nhật' : 'Tạo sách'}</button>
        `,
    });

    document.getElementById('mb-cancel').addEventListener('click', closeModal);
    document.getElementById('mb-save').addEventListener('click', async () => {
        const form = document.getElementById('modal-book-form');
        if (!form.reportValidity()) return;

        const tacGiaIds = Array.from(document.getElementById('mb-tg').selectedOptions).map((o) => Number(o.value));
        const payload = {
            tenSach: document.getElementById('mb-ten').value.trim(),
            donGia: Number(document.getElementById('mb-gia').value),
            soLuongCo: Number(document.getElementById('mb-sl').value),
            donViTinh: document.getElementById('mb-dvt').value.trim(),
            khoHang: document.getElementById('mb-kho').value.trim(),
            moTa: document.getElementById('mb-mota').value.trim(),
            loaiSach: { maLoai: Number(document.getElementById('mb-loai').value) },
            nhaXuatBan: { maNXB: Number(document.getElementById('mb-nxb').value) },
            tacGiaIds,
        };

        if (isEdit) {
            const imgsText = document.getElementById('mb-imgs')?.value || '';
            const urls = imgsText
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);
            if (urls.length) {
                payload.hinhAnhList = urls.map((u) => ({ duongDan: u }));
            }
        }

        try {
            if (isEdit) {
                await SachAPI.update(book.maSach, payload);
                showToast(`Đã cập nhật sách #${book.maSach}!`, 'success');
            } else {
                await SachAPI.create(payload);
                showToast('Thêm sách mới thành công!', 'success');
            }
            closeModal();
            await loadBooksTable(container);
        } catch (err) {
            showToast(`Lưu sách thất bại: ${err.message}`, 'error');
        }
    });
}
