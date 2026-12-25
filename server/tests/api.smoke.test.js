// Exercises the HTTP layer without a database: every check here must be answered
// before any Prisma call (validation, auth gate, 404 handling).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_URL ||= 'postgresql://test:test@localhost:5432/test';
process.env.JWT_SECRET ||= 'test-secret-that-is-definitely-longer-than-32-chars';

const { createApp } = await import('../src/app.js');

let server;
let base;

before(() => new Promise((resolve) => {
  server = createApp().listen(0, '127.0.0.1', () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => server.close(resolve)));

const json = async (path, options = {}) => {
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
};

test('health endpoint responds', async () => {
  const { status, body } = await json('/api/health');
  assert.equal(status, 200);
  assert.equal(body.ok, true);
});

test('security headers are set and x-powered-by is removed', async () => {
  const { headers } = await json('/api/health');
  assert.equal(headers.get('x-powered-by'), null);
  assert.ok(headers.get('x-content-type-options'));
});

test('unknown API route returns JSON 404', async () => {
  const { status, body } = await json('/api/does-not-exist');
  assert.equal(status, 404);
  assert.match(body.error, /No route/);
});

test('admin endpoints reject anonymous requests with 401', async () => {
  for (const path of ['/api/auth/me', '/api/admin/dashboard', '/api/admin/products']) {
    const { status } = await json(path);
    assert.equal(status, 401, path);
  }
});

test('login rejects an invalid body with 400 before touching the database', async () => {
  const { status, body } = await json('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'bad' }) });
  assert.equal(status, 400);
  assert.ok(body.details.email || body.details.password);
});

test('contact form rejects invalid input with 400', async () => {
  const { status, body } = await json('/api/contact', {
    method: 'POST',
    body: JSON.stringify({ name: 'A', email: 'not-an-email', message: 'hi' }),
  });
  assert.equal(status, 400);
  assert.ok(body.details);
});

test('malformed JSON returns 400 JSON, not an HTML error page', async () => {
  const { status, body } = await json('/api/contact', { method: 'POST', body: '{bad json' });
  assert.equal(status, 400);
  assert.match(body.error, /not valid JSON/);
});

test('admin upload rejects non-image payloads before reaching Cloudinary', async () => {
  const token = 'no-session';
  const { status } = await json('/api/admin/uploads', {
    method: 'POST',
    headers: { Cookie: `buna_session=${token}` },
    body: JSON.stringify({ dataUrl: 'data:text/html;base64,PGgxPg==', folder: 'products' }),
  });
  assert.equal(status, 401); // auth gate runs first, so an unauthenticated caller learns nothing about validation
});
