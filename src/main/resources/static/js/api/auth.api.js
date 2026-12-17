import { request } from '../core/http.js';

/**
 * Endpoint: /auth (AuthenticationController)
 * - POST /auth/token
 * - POST /auth/introspect
 * - POST /auth/refresh
 * - POST /auth/logout
 */
export const AuthAPI = {
    login: (userName, matKhau) =>
        request('/auth/token', {
            method: 'POST',
            body: { userName, matKhau },
            auth: false,
        }),

    introspect: (token) =>
        request('/auth/introspect', {
            method: 'POST',
            body: { token },
            auth: false,
        }),

    refresh: (token) =>
        request('/auth/refresh', {
            method: 'POST',
            body: { token },
        }),

    logout: (token) =>
        request('/auth/logout', {
            method: 'POST',
            body: { token },
        }),
};
