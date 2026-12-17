import { escapeHtml } from '../config.js';

export function showToast(message, type = 'info') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast-item ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateX(16px)';
        el.style.transition = 'all 0.2s ease';
        setTimeout(() => el.remove(), 220);
    }, 3200);
}

export function openModal({ title, bodyHtml, footerHtml = '' }) {
    const backdrop = document.getElementById('app-modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-footer').innerHTML =
        footerHtml || `<button class="btn btn-outline" id="modal-close-default">Đóng</button>`;

    backdrop.classList.add('open');
    const closeBtn = document.getElementById('modal-close-default');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
}

export function closeModal() {
    document.getElementById('app-modal')?.classList.remove('open');
}

export function renderEndpointPills(endpoints) {
    return `
        <div class="endpoint-group">
            ${endpoints
                .map(({ method, path }) => {
                    const cls = `ep-${method.toLowerCase().split('/')[0]}`;
                    return `<span class="ep-pill"><span class="ep-method ${cls}">${escapeHtml(method)}</span>${escapeHtml(path)}</span>`;
                })
                .join('')}
        </div>
    `;
}

export function renderStars(avg) {
    const val = Number(avg || 0);
    const full = Math.round(val);
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `<i class="${i <= full ? 'fa-solid' : 'fa-regular'} fa-star"></i>`;
    }
    return html;
}

export function renderBookCover(book) {
    const imgUrl = Array.isArray(book.hinhAnhs) && book.hinhAnhs.length > 0 ? book.hinhAnhs[0] : null;
    if (imgUrl && /^https?:\/\/|^\//.test(imgUrl)) {
        return `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(book.tenSach)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
                <div class="book-cover-fallback tone-${(Number(book.maSach || 1) % 5) + 1}" style="display:none;">
                    ${fallbackCoverInner(book)}
                </div>`;
    }
    return `<div class="book-cover-fallback tone-${(Number(book.maSach || 1) % 5) + 1}">
                ${fallbackCoverInner(book)}
            </div>`;
}

function fallbackCoverInner(book) {
    const cat = book.loaiSach?.tenLoai || 'FBC Bookstore';
    const authors = Array.isArray(book.tacGiaSet) && book.tacGiaSet.length
        ? book.tacGiaSet.map((t) => t.tenTG).join(', ')
        : (book.nhaXuatBan?.tenNXB || 'FBC Publishing');
    return `
        <div class="book-cover-cat">${escapeHtml(cat)}</div>
        <div class="book-cover-title">${escapeHtml(book.tenSach || 'Sách')}</div>
        <div class="book-cover-author">${escapeHtml(authors)}</div>
    `;
}

export function setAppContent(html) {
    const root = document.getElementById('app-root');
    if (root) root.innerHTML = html;
}
