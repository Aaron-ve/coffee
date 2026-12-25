// API client. Base URL comes from VITE_API_URL; in development the Vite proxy forwards /api.
// Cookies are sent with every request so the admin session works across the API boundary.
const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(method, path, { body, signal } = {}) {
  const hasBody = body !== undefined;
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: hasBody ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  // Session expired mid-use: let the admin shell send the user back to sign-in.
  if (res.status === 401 && path !== '/auth/me' && !path.startsWith('/auth/login')) {
    window.dispatchEvent(new Event('buna:unauthorized'));
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }
  return data;
}

export const apiGet = (path, opts = {}) => request('GET', path, opts);
export const apiPost = (path, body, opts = {}) => request('POST', path, { ...opts, body });
export const apiPut = (path, body, opts = {}) => request('PUT', path, { ...opts, body });
export const apiPatch = (path, body, opts = {}) => request('PATCH', path, { ...opts, body });
export const apiDelete = (path, opts = {}) => request('DELETE', path, opts);
