/**
 * Hash Router phân chia theo đường dẫn endpoint
 * Ví dụ: #/sach, #/sach/1, #/gh, #/don-hang, #/giam-gia, #/kh, #/auth, #/admin/baocao_doanhthu
 */
const routes = [];

export function registerRoute(pattern, handler) {
    routes.push({ pattern, handler });
}

export function navigate(hashPath) {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    if (window.location.hash === normalized) {
        handleRouteChange();
    } else {
        window.location.hash = normalized;
    }
}

export function getCurrentPath() {
    const raw = window.location.hash.replace(/^#/, '') || '/sach';
    return raw.startsWith('/') ? raw : `/${raw}`;
}

export async function handleRouteChange() {
    const path = getCurrentPath();
    const [pathname, queryStr] = path.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryStr || ''));

    for (const r of routes) {
        const match = matchPath(r.pattern, pathname);
        if (match) {
            updateActiveNav(pathname);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            await r.handler(match.params, query);
            return;
        }
    }

    // Fallback về danh sách sách
    navigate('/sach');
}

function matchPath(pattern, pathname) {
    const pParts = pattern.split('/').filter(Boolean);
    const aParts = pathname.split('/').filter(Boolean);
    if (pParts.length !== aParts.length) return null;

    const params = {};
    for (let i = 0; i < pParts.length; i++) {
        if (pParts[i].startsWith(':')) {
            params[pParts[i].slice(1)] = decodeURIComponent(aParts[i]);
        } else if (pParts[i] !== aParts[i]) {
            return null;
        }
    }
    return { params };
}

function updateActiveNav(pathname) {
    document.querySelectorAll('[data-nav-prefix]').forEach((el) => {
        const prefix = el.getAttribute('data-nav-prefix');
        const active =
            pathname === prefix ||
            (prefix !== '/' && pathname.startsWith(prefix + '/'));
        el.classList.toggle('active', active);
    });
}

export function startRouter() {
    window.addEventListener('hashchange', handleRouteChange);
    handleRouteChange();
}
