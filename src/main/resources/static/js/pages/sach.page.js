import { SachAPI } from '../api/sach.api.js';
import { LoaiSachAPI } from '../api/loai-sach.api.js';
import { TacGiaAPI } from '../api/tac-gia.api.js';
import { GioHangAPI } from '../api/gio-hang.api.js';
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

let activeCategoryId = null;
let suggestTimer = null;

export async function renderSachPage() {
    setAppContent(`
        <section class="hero-editorial">
            <div>
                <span class="hero-kicker">FBC BOOKSTORE • REST API MODULAR UI</span>
                <h1>Khám phá tri thức qua từng trang sách chọn lọc</h1>
                <p>Hệ thống bán sách trực tuyến FBC — giao diện phân tách rõ ràng theo từng nhóm endpoint backend để dễ sử dụng, vận hành và kiểm thử.</p>
            </div>
            <div class="hero-search-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.55rem;">
                    <strong style="font-size:0.88rem;color:var(--navy-900);">Tìm kiếm sách nhanh</strong>
                    <span class="ep-pill"><span class="ep-method ep-get">GET</span>/sach/search &amp; /suggest</span>
                </div>
                <div class="search-wrap" style="display:flex;gap:0.5rem;">
                    <input type="text" id="sach-search-input" class="form-control" placeholder="Nhập tên sách, từ khóa..." autocomplete="off">
                    <button class="btn btn-accent" id="sach-search-btn"><i class="fa-solid fa-magnifying-glass"></i> Tìm</button>
                    <div class="suggest-dropdown" id="sach-suggest-list"></div>
                </div>
                <div id="sach-search-note" class="form-hint" style="margin-top:0.45rem;">Gõ từ khóa để nhận gợi ý tức thì từ Elasticsearch hoặc nhấn Tìm.</div>
            </div>
        </section>

        <div class="page-header">
            <div>
                <h2 class="page-title">Kho sách &amp; Danh mục</h2>
                <p class="page-subtitle">Lọc theo thể loại, tác giả hoặc khoảng giá bán</p>
            </div>
            ${renderEndpointPills([
                { method: 'GET', path: '/sach' },
                { method: 'GET', path: '/sach/the-loai/{maLoai}' },
                { method: 'POST', path: '/sach/request-sach' },
                { method: 'GET', path: '/loai-sach' },
                { method: 'GET', path: '/tac-gia' },
            ])}
        </div>

        <div class="category-chips" id="sach-cat-chips">
            <button class="chip active" data-cat="">Tất cả thể loại</button>
        </div>

        <form class="filter-bar" id="sach-filter-form">
            <div class="form-group" style="min-width:140px;flex:1;">
                <label class="form-label">Giá tối thiểu (VND)</label>
                <input type="number" id="filter-min" class="form-control" min="0" step="10000" placeholder="0">
            </div>
            <div class="form-group" style="min-width:140px;flex:1;">
                <label class="form-label">Giá tối đa (VND)</label>
                <input type="number" id="filter-max" class="form-control" min="0" step="10000" placeholder="500000">
            </div>
            <div class="form-group" style="min-width:165px;flex:1;">
                <label class="form-label">Sắp xếp theo</label>
                <select id="filter-orderBy" class="form-select">
                    <option value="donGia">Giá bán (donGia)</option>
                    <option value="tenSach">Tên sách (tenSach)</option>
                </select>
            </div>
            <div class="form-group" style="min-width:140px;flex:1;">
                <label class="form-label">Thứ tự</label>
                <select id="filter-order" class="form-select">
                    <option value="asc">Tăng dần (ASC)</option>
                    <option value="desc">Giảm dần (DESC)</option>
                </select>
            </div>
            <div class="form-group" style="min-width:170px;flex:1;">
                <label class="form-label">Lọc theo tác giả</label>
                <select id="filter-author" class="form-select">
                    <option value="">— Tất cả tác giả —</option>
                </select>
            </div>
            <div style="display:flex;gap:0.45rem;">
                <button type="submit" class="btn btn-primary"><i class="fa-solid fa-filter"></i> Lọc</button>
                <button type="button" id="filter-reset" class="btn btn-outline">Đặt lại</button>
            </div>
        </form>

        <div id="sach-result-info" style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:0.85rem;"></div>
        <div id="sach-grid" class="book-grid">
            <div class="empty-state" style="grid-column:1/-1;">Đang tải danh sách sách...</div>
        </div>
    `);

    activeCategoryId = null;
    await loadCatalogSources();
    bindSachEvents();
}

async function loadCatalogSources() {
    const [catRes, authorRes, booksRes] = await Promise.allSettled([
        LoaiSachAPI.getAll(),
        TacGiaAPI.getAll(),
        SachAPI.getAll(),
    ]);

    if (catRes.status === 'fulfilled') {
        state.categories = catRes.value?.result || [];
        renderCategoryChips(state.categories);
    }

    if (authorRes.status === 'fulfilled') {
        state.authors = authorRes.value?.result || [];
        const sel = document.getElementById('filter-author');
        if (sel) {
            sel.innerHTML =
                `<option value="">— Tất cả tác giả —</option>` +
                state.authors
                    .map((a) => `<option value="${a.maTG}">${escapeHtml(a.tenTG)}</option>`)
                    .join('');
        }
    }

    if (booksRes.status === 'fulfilled') {
        state.books = booksRes.value?.result || [];
        renderBookGrid(state.books, `Hiển thị toàn bộ ${state.books.length} đầu sách`);
    } else {
        document.getElementById('sach-grid').innerHTML = `
            <div class="alert-box alert-danger" style="grid-column:1/-1;">
                Không thể tải danh sách sách từ <code>GET /sach</code>: ${escapeHtml(booksRes.reason?.message || 'Lỗi kết nối backend')}
            </div>`;
    }
}

function renderCategoryChips(categories) {
    const container = document.getElementById('sach-cat-chips');
    if (!container) return;
    container.innerHTML =
        `<button class="chip ${!activeCategoryId ? 'active' : ''}" data-cat="">Tất cả thể loại</button>` +
        categories
            .map(
                (c) => `
            <button class="chip ${String(activeCategoryId) === String(c.maLoai) ? 'active' : ''}" data-cat="${c.maLoai}">
                ${escapeHtml(c.tenLoai)}
            </button>`
            )
            .join('');

    container.querySelectorAll('.chip').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const catId = btn.getAttribute('data-cat');
            activeCategoryId = catId || null;
            container.querySelectorAll('.chip').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            try {
                if (!catId) {
                    const res = await SachAPI.getAll();
                    state.books = res?.result || [];
                    renderBookGrid(state.books, `Hiển thị toàn bộ ${state.books.length} đầu sách`);
                } else {
                    const res = await SachAPI.getByCategory(catId);
                    const list = res?.result || [];
                    renderBookGrid(list, `Thể loại "${btn.textContent.trim()}" — ${list.length} sách`);
                }
            } catch (err) {
                showToast(`Lỗi lọc thể loại: ${err.message}`, 'error');
            }
        });
    });
}

function bindSachEvents() {
    const searchInput = document.getElementById('sach-search-input');
    const searchBtn = document.getElementById('sach-search-btn');
    const suggestBox = document.getElementById('sach-suggest-list');

    // Autocomplete suggest: GET /sach/suggest?term=...
    searchInput.addEventListener('input', () => {
        clearTimeout(suggestTimer);
        const term = searchInput.value.trim();
        if (term.length < 2) {
            suggestBox.classList.remove('open');
            suggestBox.innerHTML = '';
            return;
        }
        suggestTimer = setTimeout(async () => {
            try {
                const res = await SachAPI.suggest(term);
                const list = res?.result || [];
                renderSuggestions(list, suggestBox);
            } catch {
                // Fallback gợi ý cục bộ nếu Elasticsearch chưa khởi động
                const local = state.books
                    .filter((b) => (b.tenSach || '').toLowerCase().includes(term.toLowerCase()))
                    .slice(0, 6);
                renderSuggestions(local, suggestBox);
            }
        }, 250);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrap')) {
            suggestBox.classList.remove('open');
        }
    });

    const executeSearch = async () => {
        const term = searchInput.value.trim();
        suggestBox.classList.remove('open');
        if (!term) {
            renderBookGrid(state.books, `Hiển thị toàn bộ ${state.books.length} đầu sách`);
            return;
        }
        try {
            const res = await SachAPI.search(term);
            const list = res?.result || [];
            renderBookGrid(list, `Kết quả tìm kiếm "${term}" (GET /sach/search) — ${list.length} sách`);
        } catch (err) {
            // Fallback lọc cục bộ nhưng thông báo rõ tình trạng ES
            const lower = term.toLowerCase();
            const fallback = state.books.filter(
                (b) =>
                    (b.tenSach || '').toLowerCase().includes(lower) ||
                    (b.moTa || '').toLowerCase().includes(lower)
            );
            showToast(`Elasticsearch không sẵn sàng (${err.message}). Đang hiển thị kết quả lọc cục bộ.`, 'warning');
            renderBookGrid(fallback, `Kết quả lọc cục bộ cho "${term}" — ${fallback.length} sách`);
        }
    };

    searchBtn.addEventListener('click', executeSearch);
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            executeSearch();
        }
    });

    // Price filter & sort: POST /sach/request-sach
    document.getElementById('sach-filter-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const minPrice = document.getElementById('filter-min').value;
        const maxPrice = document.getElementById('filter-max').value;
        const orderBy = document.getElementById('filter-orderBy').value;
        const order = document.getElementById('filter-order').value;
        const authorId = document.getElementById('filter-author').value;

        if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
            showToast('Giá tối thiểu không được lớn hơn giá tối đa.', 'warning');
            return;
        }

        try {
            const res = await SachAPI.filterByPrice({ minPrice, maxPrice, orderBy, order });
            let list = res?.result || [];
            if (authorId) {
                list = list.filter((b) =>
                    Array.isArray(b.tacGiaSet) && b.tacGiaSet.some((t) => String(t.maTG) === String(authorId))
                );
            }
            renderBookGrid(list, `Kết quả lọc (${list.length} sách) qua POST /sach/request-sach`);
        } catch (err) {
            showToast(`Lỗi lọc sách: ${err.message}`, 'error');
        }
    });

    document.getElementById('filter-reset').addEventListener('click', async () => {
        document.getElementById('filter-min').value = '';
        document.getElementById('filter-max').value = '';
        document.getElementById('filter-orderBy').value = 'donGia';
        document.getElementById('filter-order').value = 'asc';
        document.getElementById('filter-author').value = '';
        searchInput.value = '';
        activeCategoryId = null;
        document.querySelectorAll('#sach-cat-chips .chip').forEach((b, idx) => b.classList.toggle('active', idx === 0));
        try {
            const res = await SachAPI.getAll();
            state.books = res?.result || [];
            renderBookGrid(state.books, `Hiển thị toàn bộ ${state.books.length} đầu sách`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
}

function renderSuggestions(list, box) {
    if (!list.length) {
        box.classList.remove('open');
        box.innerHTML = '';
        return;
    }
    box.innerHTML = list
        .map(
            (item) => `
        <div class="suggest-item" data-id="${item.maSach}">
            <span>${escapeHtml(item.tenSach)}</span>
            <strong style="color:var(--danger);white-space:nowrap;">${formatMoney(item.donGia)}</strong>
        </div>`
        )
        .join('');
    box.classList.add('open');

    box.querySelectorAll('.suggest-item').forEach((row) => {
        row.addEventListener('click', () => {
            box.classList.remove('open');
            navigate(`/sach/${row.getAttribute('data-id')}`);
        });
    });
}

function renderBookGrid(books, infoText) {
    const infoEl = document.getElementById('sach-result-info');
    if (infoEl) infoEl.textContent = infoText;

    const grid = document.getElementById('sach-grid');
    if (!grid) return;

    if (!books || books.length === 0) {
        grid.innerHTML = `
            <div class="card-box empty-state" style="grid-column:1/-1;">
                <i class="fa-solid fa-book-open"></i>
                <p style="margin:0;font-weight:600;">Không tìm thấy cuốn sách nào phù hợp.</p>
                <p style="margin:0.25rem 0 0;font-size:0.85rem;">Thử thay đổi từ khóa, thể loại hoặc khoảng giá lọc.</p>
            </div>`;
        return;
    }

    grid.innerHTML = books
        .map((book) => {
            const authors =
                Array.isArray(book.tacGiaSet) && book.tacGiaSet.length
                    ? book.tacGiaSet.map((t) => t.tenTG).join(', ')
                    : book.nhaXuatBan?.tenNXB || 'Đang cập nhật';
            const stock = book.soLuongCo ?? 0;
            const ratingHtml = book.soLuotDG
                ? `${renderStars(book.avgSao)} <span style="color:var(--text-muted);">(${Number(book.avgSao || 0).toFixed(1)} • ${book.soLuotDG})</span>`
                : `<span style="color:var(--text-muted);font-size:0.78rem;">Chưa có đánh giá</span>`;

            return `
                <article class="book-card">
                    <div class="book-cover" data-open="${book.maSach}">
                        ${renderBookCover(book)}
                        <span class="book-stock-pill">Còn ${stock}</span>
                    </div>
                    <div class="book-body">
                        <div class="book-meta-cat">${escapeHtml(book.loaiSach?.tenLoai || 'Sách')}</div>
                        <h3 class="book-title" data-open="${book.maSach}">${escapeHtml(book.tenSach)}</h3>
                        <div class="book-author"><i class="fa-regular fa-pen-to-square"></i> ${escapeHtml(authors)}</div>
                        <div class="book-rating">${ratingHtml}</div>
                        <div class="book-footer">
                            <span class="price-tag">${formatMoney(book.donGia)}</span>
                            <button class="btn btn-primary btn-sm" data-add-cart="${book.maSach}" ${stock <= 0 ? 'disabled' : ''}>
                                <i class="fa-solid fa-cart-plus"></i> Thêm
                            </button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join('');

    grid.querySelectorAll('[data-open]').forEach((el) => {
        el.addEventListener('click', () => navigate(`/sach/${el.getAttribute('data-open')}`));
    });

    grid.querySelectorAll('[data-add-cart]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!state.token) {
                showToast('Vui lòng đăng nhập để thêm sách vào giỏ hàng.', 'warning');
                navigate('/auth');
                return;
            }
            const maSach = btn.getAttribute('data-add-cart');
            try {
                await GioHangAPI.addItem(maSach, 1);
                showToast('Đã thêm sách vào giỏ hàng!', 'success');
                try {
                    const cartRes = await GioHangAPI.getMyCart();
                    setCart(cartRes?.result || null);
                } catch {}
            } catch (err) {
                showToast(`Không thể thêm vào giỏ: ${err.message}`, 'error');
            }
        });
    });
}
