import { DanhGiaAPI } from '../../api/danh-gia.api.js';
import { DiaChiAPI } from '../../api/dia-chi.api.js';
import { escapeHtml } from '../../config.js';
import { renderEndpointPills, renderStars, showToast } from '../../core/ui.js';

export async function renderAdminDanhGiaTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Kiểm duyệt Đánh giá</h2>
                <p class="page-subtitle">Xem và xóa các đánh giá vi phạm quy định cộng đồng</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/danh_gia' },
                { method: 'DELETE', path: '/danh_gia/{maDanhGia}' },
            ])}
        </div>
        <div id="admin-dg-wrap"><div class="card-box empty-state">Đang tải...</div></div>
    `;
    await loadReviewsTable();
}

async function loadReviewsTable() {
    const wrap = document.getElementById('admin-dg-wrap');
    try {
        const res = await DanhGiaAPI.getAll();
        const list = res?.result || [];
        wrap.innerHTML = `
            <div class="table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Khách hàng</th>
                            <th>Sách</th>
                            <th>Số sao</th>
                            <th>Nội dung bình luận</th>
                            <th>Thời gian</th>
                            <th style="text-align:right;">Xóa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            list.length
                                ? list
                                      .map(
                                          (r) => `
                                    <tr>
                                        <td><strong>#${r.maDanhGia}</strong></td>
                                        <td>${escapeHtml(r.hoTen || '—')}</td>
                                        <td>${escapeHtml(r.tenSach || '—')}</td>
                                        <td style="color:#d97706;white-space:nowrap;">${renderStars(r.soSao)}</td>
                                        <td>${escapeHtml(r.binhLuan || '')}</td>
                                        <td style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(r.ngayBL || '')}</td>
                                        <td style="text-align:right;">
                                            <button class="btn btn-danger btn-sm" data-del-dg="${r.maDanhGia}"><i class="fa-solid fa-trash"></i></button>
                                        </td>
                                    </tr>`
                                      )
                                      .join('')
                                : `<tr><td colspan="7" style="text-align:center;">Chưa có đánh giá nào</td></tr>`
                        }
                    </tbody>
                </table>
            </div>`;

        wrap.querySelectorAll('[data-del-dg]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-del-dg');
                if (!confirm(`Xóa đánh giá #${id}?`)) return;
                try {
                    await DanhGiaAPI.remove(id);
                    showToast('Đã xóa đánh giá!', 'success');
                    await loadReviewsTable();
                } catch (err) {
                    showToast(`Lỗi xóa: ${err.message}`, 'error');
                }
            });
        });
    } catch (err) {
        wrap.innerHTML = `<div class="alert-box alert-danger">Lỗi tải đánh giá (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}</div>`;
    }
}

export async function renderAdminDiaChiTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Quản lý Địa giới hành chính</h2>
                <p class="page-subtitle">Tra cứu và bổ sung dữ liệu Tỉnh/Thành phố &amp; Quận/Huyện</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET/POST', path: '/tinh' },
                { method: 'GET/POST', path: '/quan-huyen' },
            ])}
        </div>
        <div id="admin-dc-wrap"><div class="card-box empty-state">Đang tải dữ liệu địa giới...</div></div>
    `;
    await loadAddressLists();
}

async function loadAddressLists() {
    const wrap = document.getElementById('admin-dc-wrap');
    const [tRes, qRes] = await Promise.allSettled([
        DiaChiAPI.getTinhs(),
        DiaChiAPI.getQuanHuyens(),
    ]);

    const tinhs = tRes.status === 'fulfilled' ? tRes.value?.result || [] : [];
    const qhs = qRes.status === 'fulfilled' ? qRes.value?.result || [] : [];

    wrap.innerHTML = `
        <div class="split-layout">
            <div class="card-box">
                <h3 style="margin:0 0 0.75rem;font-family:var(--font-serif);color:var(--navy-900);">Tỉnh / Thành phố (${tinhs.length})</h3>
                <form id="form-add-tinh" style="display:flex;gap:0.5rem;margin-bottom:0.85rem;">
                    <input type="text" id="new-tinh-name" class="form-control" placeholder="Tên tỉnh/thành mới..." required>
                    <button type="submit" class="btn btn-primary btn-sm">Thêm</button>
                </form>
                <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
                    <table class="data-table">
                        <thead><tr><th>Mã Tỉnh</th><th>Tên Tỉnh/TP</th></tr></thead>
                        <tbody>
                            ${tinhs.map((t) => `<tr><td>#${t.maTinh}</td><td>${escapeHtml(t.tenTinh)}</td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="card-box">
                <h3 style="margin:0 0 0.75rem;font-family:var(--font-serif);color:var(--navy-900);">Quận / Huyện (${qhs.length})</h3>
                <form id="form-add-qh" style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.85rem;">
                    <select id="new-qh-tinh" class="form-select" style="flex:1;min-width:150px;" required>
                        <option value="">— Chọn Tỉnh —</option>
                        ${tinhs.map((t) => `<option value="${t.maTinh}">${escapeHtml(t.tenTinh)}</option>`).join('')}
                    </select>
                    <input type="text" id="new-qh-name" class="form-control" style="flex:1;min-width:150px;" placeholder="Tên quận/huyện..." required>
                    <button type="submit" class="btn btn-primary btn-sm">Thêm</button>
                </form>
                <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
                    <table class="data-table">
                        <thead><tr><th>Mã QH</th><th>Tên Quận/Huyện</th><th>Thuộc Tỉnh</th></tr></thead>
                        <tbody>
                            ${qhs
                                .slice(0, 120)
                                .map(
                                    (q) =>
                                        `<tr><td>#${q.maQuanHuyen}</td><td>${escapeHtml(q.tenQuanHuyen)}</td><td>${escapeHtml(q.tinh?.tenTinh || q.maTinh || '—')}</td></tr>`
                                )
                                .join('')}
                        </tbody>
                    </table>
                </div>
                ${qhs.length > 120 ? `<div class="form-hint" style="margin-top:0.4rem;">Hiển thị 120/${qhs.length} quận/huyện đầu tiên.</div>` : ''}
            </div>
        </div>
    `;

    document.getElementById('form-add-tinh').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await DiaChiAPI.createTinh(document.getElementById('new-tinh-name').value.trim());
            showToast('Đã thêm Tỉnh/TP mới!', 'success');
            await loadAddressLists();
        } catch (err) {
            showToast(`Lỗi thêm Tỉnh: ${err.message}`, 'error');
        }
    });

    document.getElementById('form-add-qh').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await DiaChiAPI.createQuanHuyen(
                document.getElementById('new-qh-name').value.trim(),
                document.getElementById('new-qh-tinh').value
            );
            showToast('Đã thêm Quận/Huyện mới!', 'success');
            await loadAddressLists();
        } catch (err) {
            showToast(`Lỗi thêm Quận/Huyện: ${err.message}`, 'error');
        }
    });
}
