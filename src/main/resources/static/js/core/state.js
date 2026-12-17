import { TOKEN_STORAGE_KEY } from '../config.js';

export const state = {
    token: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
    user: null,          // { id, userName, hoTen, role, roles, accountType: 'KH' | 'NV', raw }
    books: [],
    categories: [],
    authors: [],
    vouchers: [],
    provinces: [],
    districts: [],
    cart: null,
    cartCount: 0,
};

const listeners = new Set();

export function subscribeState(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function notifyState() {
    listeners.forEach((fn) => fn(state));
}

export function setToken(newToken) {
    state.token = newToken || null;
    if (newToken) {
        localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    notifyState();
}

export function setUser(userObj) {
    state.user = userObj;
    notifyState();
}

export function setCart(cartObj) {
    state.cart = cartObj;
    const items = cartObj?.chiTietGHResponses || [];
    state.cartCount = items.reduce((sum, it) => sum + (it.soLuong || 0), 0);
    notifyState();
}

export function isAdminOrStaff() {
    const r = state.user?.role;
    return r === 'ADMIN' || r === 'STAFF';
}

export function isAdmin() {
    return state.user?.role === 'ADMIN';
}
