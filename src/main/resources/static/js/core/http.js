import { API_BASE } from '../config.js';
import { state } from './state.js';

const apiLogs = [];
const logListeners = new Set();

export function getApiLogs() {
    return apiLogs;
}

export function clearApiLogs() {
    apiLogs.length = 0;
    logListeners.forEach((fn) => fn(apiLogs));
}

export function subscribeApiLogs(fn) {
    logListeners.add(fn);
    return () => logListeners.delete(fn);
}

function recordLog(entry) {
    apiLogs.unshift(entry);
    if (apiLogs.length > 60) apiLogs.pop();
    logListeners.forEach((fn) => fn(apiLogs));
}

/**
 * HTTP client dùng chung cho toàn bộ các module API theo endpoint
 */
export async function request(endpoint, { method = 'GET', body = null, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }

    const options = { method, headers };
    if (body !== null && body !== undefined) {
        options.body = JSON.stringify(body);
    }

    const startedAt = performance.now();
    const url = `${API_BASE}${endpoint}`;

    try {
        const res = await fetch(url, options);
        const duration = Math.round(performance.now() - startedAt);
        const contentType = res.headers.get('content-type') || '';

        let data = null;
        if (contentType.includes('application/json')) {
            data = await res.json().catch(() => null);
        } else {
            const text = await res.text().catch(() => '');
            data = text ? { message: text, result: text } : null;
        }

        recordLog({
            time: new Date().toLocaleTimeString('vi-VN'),
            method,
            endpoint,
            status: res.status,
            duration,
            ok: res.ok,
        });

        if (!res.ok) {
            const msg =
                data?.message ||
                (data?.code ? `Lỗi nghiệp vụ (Mã ${data.code})` : `HTTP ${res.status} - Yêu cầu thất bại`);
            const err = new Error(msg);
            err.status = res.status;
            err.payload = data;
            throw err;
        }

        return data;
    } catch (err) {
        if (!err.status) {
            const duration = Math.round(performance.now() - startedAt);
            recordLog({
                time: new Date().toLocaleTimeString('vi-VN'),
                method,
                endpoint,
                status: 'ERR',
                duration,
                ok: false,
            });
        }
        throw err;
    }
}
