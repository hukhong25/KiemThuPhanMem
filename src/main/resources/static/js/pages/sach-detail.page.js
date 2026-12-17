import { SachAPI } from '../api/sach.api.js';
import { GioHangAPI } from '../api/gio-hang.api.js';
import { DanhGiaAPI } from '../api/danh-gia.api.js';
import { state, setCart } from '../core/state.js';
import { navigate } from '../core/router.js';
import { formatMoney, escapeHtml } from '../config.js';
import {
    setAppContent,
    renderEndpointPills,
    renderBookCover,
    renderStars,
    showToast,
} from '../core/ui.js';

export async function renderSachDetailPage(params) {
    const maSach = params.id;
    setAppContent(`<div class="card-box empty-state">Đang tải chi tiết sách #${escapeHtml(maSach)}...</div>`);

    let book;
    try {
        const res = await SachAPI.getById(maSach);
        book = res?.result;
        if (!book) throw new Error('Không tìm thấy dữ liệu sách.');
    } catch (err) {
        setAppContent(`
            <div class="alert-box alert-danger">Lỗi tải chi tiết sách: ${escapeHtml(err.message)}</div>
            <button class="btn btn-outline" id="btn-back-books"><i class="fa-solid fa-arrow-left"></i> Quay lại danh sách</button>
        `);
        document.getElementById('btn-back-books')?.addEventListener('click', () => navigate('/sach'));
        return;
    }

    const authors =
        Array.isArray(book.tacGiaSet) && book.tacGiaSet.length
            ? book.tacGiaSet.map((t) => t.tenTG).join(', ')
            : 'Đang cập nhật';

    setAppContent(`
        <div class="page-header">
            <div>
                <button class="btn btn-ghost btn-sm" id="detail-back" style="padding-left:0;margin-bottom:0.25rem;">
                    <i class="fa-solid fa-arrow-left"></i> Quay lại kho sách
                </button>
                <h2 class="page-title">${escapeHtml(book.tenSach)}</h2>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: `/sach/${maSach}` },
                { method: 'POST', path: '/gh/addGH' },
                { method: 'GET/POST', path: '/danh_gia' },
            ])}
        </div>

        <div class="card-box detail-layout">
            <div style="border-radius:var(--radius-md);overflow:hidden;height:400px;border:1px solid var(--border-light);">
                ${renderBookCover(book)}
            </div>
            <div>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
                    <span class="status-pill status-confirmed">${escapeHtml(book.loaiSach?.tenLoai || 'Chưa phân loại')}</span>
                    <span class="status-pill ${book.soLuongCo > 0 ? 'status-done' : 'status-cancelled'}">
                        ${book.soLuongCo > 0 ? `Còn ${book.soLuongCo} ${escapeHtml(book.donViTinh || 'cuốn')}` : 'Hết hàng'}
                    </span>
                </div>

                <div style="font-size:1.75rem;font-weight:700;color:var(--danger);margin-bottom:0.65rem;">
                    ${formatMoney(book.donGia)}
                </div>

                <div class="book-rating" style="margin-bottom:1rem;font-size:0.95rem;">
                    ${renderStars(book.avgSao)}
                    <span style="color:var(--text-secondary);">
                        ${book.soLuotDG ? `${Number(book.avgSao || 0).toFixed(1)} / 5 (${book.soLuotDG} lượt đánh giá)` : 'Chưa có đánh giá'}
                    </span>
                </div>

                <div style="display:grid;grid-template-columns:150px 1fr;gap:0.45rem 1rem;font-size:0.9rem;margin-bottom:1.25rem;padding:0.85rem;background:var(--bg-subtle);border-radius:var(--radius-sm);">
                    <strong style="color:var(--text-secondary);">Mã sách:</strong><span>#${book.maSach}</span>
                    <strong style="color:var(--text-secondary);">Tác giả:</strong><span>${escapeHtml(authors)}</span>
                    <strong style="color:var(--text-secondary);">Nhà xuất bản:</strong><span>${escapeHtml(book.nhaXuatBan?.tenNXB || '—')}</span>
                    <strong style="color:var(--text-secondary);">Đơn vị tính:</strong><span>${escapeHtml(book.donViTinh || 'Cuốn')}</span>
                    <strong style="color:var(--text-secondary);">Kho hàng:</strong><span>${escapeHtml(book.khoHang || 'Kho chính')}</span>
                </div>

                <div style="margin-bottom:1.25rem;">
                    <strong style="display:block;margin-bottom:0.3rem;">Mô tả sản phẩm</strong>
                    <p style="margin:0;color:var(--text-secondary);white-space:pre-line;">${escapeHtml(book.moTa || 'Chưa có mô tả chi tiết cho đầu sách này.')}</p>
                </div>

                <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;padding-top:1rem;border-top:1px solid var(--border-light);">
                    <label class="form-label" for="detail-qty" style="margin:0;">Số lượng:</label>
                    <input type="number" id="detail-qty" class="form-control" value="1" min="1" max="${Math.max(1, book.soLuongCo || 1)}" style="width:90px;">
                    <button class="btn btn-primary" id="detail-add-cart" ${book.soLuongCo <= 0 ? 'disabled' : ''}>
                        <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ hàng
                    </button>
                    <button class="btn btn-outline" id="detail-go-cart">
                        <i class="fa-solid fa-bag-shopping"></i> Xem giỏ hàng
                    </button>
                </div>
            </div>
        </div>

        <div class="card-box" style="margin-top:1.25rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
                <h3 style="margin:0;font-family:var(--font-serif);color:var(--navy-900);">Đánh giá &amp; Nhận xét</h3>
                ${renderEndpointPills([
                    { method: 'GET', path: `/danh_gia/${maSach}` },
                    { method: 'POST', path: '/danh_gia' },
                ])}
            </div>

            <form id="review-form" style="padding:1rem;background:var(--bg-subtle);border-radius:var(--radius-sm);margin-bottom:1.25rem;">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
                    <strong style="font-size:0.9rem;">Gửi đánh giá của bạn</strong>
                    <div class="star-picker" id="review-stars">
                        ${[1, 2, 3, 4, 5]
                            .map((s) => `<button type="button" data-star="${s}" class="lit" title="${s} sao">★</button>`)
                            .join('')}
                    </div>
                </div>
                <textarea id="review-comment" class="form-control" rows="3" placeholder="Chia sẻ cảm nhận của bạn về cuốn sách này..." required></textarea>
                <div style="margin-top:0.65rem;display:flex;justify-content:flex-end;">
                    <button type="submit" class="btn btn-accent btn-sm"><i class="fa-solid fa-paper-plane"></i> Gửi đánh giá</button>
                </div>
            </form>

            <div id="review-list">Đang tải danh sách đánh giá...</div>
        </div>
    `);

    document.getElementById('detail-back').addEventListener('click', () => navigate('/sach'));
    document.getElementById('detail-go-cart').addEventListener('click', () => navigate('/gh'));

    document.getElementById('detail-add-cart').addEventListener('click', async () => {
        if (!state.token) {
            showToast('Vui lòng đăng nhập để thêm sách vào giỏ.', 'warning');
            navigate('/auth');
            return;
        }
        const qty = Number(document.getElementById('detail-qty').value || 1);
        try {
            await GioHangAPI.addItem(book.maSach, qty);
            showToast('Đã thêm sách vào giỏ hàng!', 'success');
            try {
                const c = await GioHangAPI.getMyCart();
                setCart(c?.result || null);
            } catch {}
        } catch (err) {
            showToast(`Lỗi thêm giỏ hàng: ${err.message}`, 'error');
        }
    });

    // Star picker logic
    let pickedStar = 5;
    const starBtns = document.querySelectorAll('#review-stars button');
    starBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            pickedStar = Number(btn.getAttribute('data-star'));
            starBtns.forEach((b) => b.classList.toggle('lit', Number(b.getAttribute('data-star')) <= pickedStar));
        });
    });

    // Submit review: POST /danh_gia
    document.getElementById('review-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!state.token) {
            showToast('Bạn cần đăng nhập tài khoản khách hàng để gửi đánh giá.', 'warning');
            navigate('/auth');
            return;
        }
        const binhLuan = document.getElementById('review-comment').value.trim();
        if (!binhLuan) return;

        try {
            await DanhGiaAPI.create({ maSach: book.maSach, soSao: pickedStar, binhLuan });
            showToast('Đã gửi đánh giá thành công!', 'success');
            document.getElementById('review-comment').value = '';
            loadReviews(book.maSach);
        } catch (err) {
            showToast(`Không thể gửi đánh giá: ${err.message}`, 'error');
        }
    });

    await loadReviews(book.maSach);
}

async function loadReviews(maSach) {
    const listEl = document.getElementById('review-list');
    if (!listEl) return;
    try {
        const res = await DanhGiaAPI.getByBook(maSach);
        const reviews = res?.result || [];
        if (!reviews.length) {
            listEl.innerHTML = `<div class="empty-state" style="padding:1.5rem;">Chưa có nhận xét nào cho cuốn sách này.</div>`;
            return;
        }
        listEl.innerHTML = reviews
            .map(
                (r) => `
            <div style="padding:0.85rem 0;border-bottom:1px solid var(--border-light);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                    <strong>${escapeHtml(r.hoTen || 'Khách hàng')}</strong>
                    <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(r.ngayBL || '')}</span>
                </div>
                <div class="book-rating" style="margin:0.25rem 0;">${renderStars(r.soSao)}</div>
                <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${escapeHtml(r.binhLuan || '')}</p>
            </div>`
            )
            .join('');
    } catch (err) {
        listEl.innerHTML = `
            <div class="alert-box alert-warning" style="margin:0;">
                Không thể tải danh sách đánh giá từ <code>GET /danh_gia/${maSach}</code> (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}.
                <div style="font-size:0.82rem;margin-top:0.25rem;">Lưu ý: Backend hiện giới hạn quyền đọc <code>/danh_gia/{maSach}</code> cho ADMIN/STAFF.</div>
            </div>`;
    }
}
