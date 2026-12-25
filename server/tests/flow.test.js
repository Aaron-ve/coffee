// End-to-end flow through the real Express app, with an in-memory stand-in for the database.
// This verifies cookies, JWT verification, bcrypt, validation, and response shapes.
// It does NOT verify Prisma queries; those need a real PostgreSQL run (see TESTING.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';

process.env.DATABASE_URL ||= 'postgresql://test:test@localhost:5432/test';
process.env.JWT_SECRET ||= 'test-secret-that-is-definitely-longer-than-32-chars';

const { createApp } = await import('../src/app.js');
const { __useClientForTests } = await import('../src/lib/prisma.js');

const PASSWORD = 'correct-horse-battery';
const state = { adminUsers: [], categories: [], contactMessages: [], activity: [] };
let seq = 0;
const nextId = () => `id${++seq}`;

const fakeDb = {
  adminUser: {
    async findUnique({ where }) {
      return state.adminUsers.find((u) => (where.id ? u.id === where.id : u.email === where.email)) ?? null;
    },
    async update({ where, data }) {
      const u = state.adminUsers.find((x) => x.id === where.id);
      Object.assign(u, data);
      return u;
    },
  },
  category: {
    async findMany({ where } = {}) {
      return state.categories.filter((c) => (where?.isActive === undefined ? true : c.isActive === where.isActive));
    },
    async create({ data }) {
      const row = { id: nextId(), isActive: true, displayOrder: 0, ...data };
      if (state.categories.some((c) => c.slug === row.slug)) {
        const err = new Error('Unique constraint');
        err.constructor = { name: 'PrismaClientKnownRequestError' };
        Object.defineProperty(err, 'constructor', { value: { name: 'PrismaClientKnownRequestError' } });
        err.code = 'P2002';
        throw err;
      }
      state.categories.push(row);
      return row;
    },
  },
  contactMessage: {
    async create({ data }) {
      const row = { id: nextId(), isRead: false, ...data };
      state.contactMessages.push(row);
      return row;
    },
  },
  activityLog: {
    async create({ data }) {
      state.activity.push(data);
      return data;
    },
  },
};

let server;
let base;

before(async () => {
  __useClientForTests(fakeDb);
  state.adminUsers.push({
    id: 'admin1',
    email: 'owner@example.com',
    name: 'Owner',
    role: 'SUPER_ADMIN',
    isActive: true,
    passwordHash: await bcrypt.hash(PASSWORD, 4),
    lastLoginAt: null,
  });
  await new Promise((resolve) => {
    server = createApp().listen(0, '127.0.0.1', () => {
      base = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(() => new Promise((resolve) => server.close(resolve)));

const call = (path, { method = 'GET', body, cookie } = {}) =>
  fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

test('wrong password is rejected with a generic message', async () => {
  const res = await call('/api/auth/login', { method: 'POST', body: { email: 'owner@example.com', password: 'wrong-password-here' } });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.match(data.error, /incorrect/);
  assert.equal(res.headers.get('set-cookie'), null);
});

test('unknown email gets the same generic response', async () => {
  const res = await call('/api/auth/login', { method: 'POST', body: { email: 'nobody@example.com', password: 'wrong-password-here' } });
  assert.equal(res.status, 401);
  assert.match((await res.json()).error, /incorrect/);
});

let sessionCookie = '';

test('correct password sets an httpOnly session cookie', async () => {
  const res = await call('/api/auth/login', { method: 'POST', body: { email: 'owner@example.com', password: PASSWORD } });
  assert.equal(res.status, 200);
  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /buna_session=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  sessionCookie = setCookie.split(';')[0];
  const body = await res.json();
  assert.equal(body.user.email, 'owner@example.com');
  assert.equal(body.user.passwordHash, undefined, 'password hash must never be returned');
});

test('/auth/me returns the signed-in admin with the session cookie', async () => {
  const res = await call('/api/auth/me', { cookie: sessionCookie });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).user.role, 'SUPER_ADMIN');
});

test('a tampered session cookie is rejected', async () => {
  const tampered = `${sessionCookie.slice(0, -4)}abcd`;
  const res = await call('/api/auth/me', { cookie: tampered });
  assert.equal(res.status, 401);
});

test('creating a category requires auth and generates a slug', async () => {
  const anon = await call('/api/categories', { method: 'POST', body: { name: 'Espresso' } });
  assert.equal(anon.status, 401);

  const res = await call('/api/categories', { method: 'POST', body: { name: 'Cappuccino & Latte', displayOrder: 2 }, cookie: sessionCookie });
  assert.equal(res.status, 201);
  const { item } = await res.json();
  assert.equal(item.slug, 'cappuccino-and-latte');
});

test('duplicate slugs return a 409 with a readable message', async () => {
  const res = await call('/api/categories', { method: 'POST', body: { name: 'Cappuccino and Latte' }, cookie: sessionCookie });
  assert.equal(res.status, 409);
  assert.match((await res.json()).error, /already exists/);
});

test('public categories list only active categories', async () => {
  state.categories.push({ id: 'hidden', name: 'Hidden', slug: 'hidden', isActive: false, displayOrder: 9 });
  const res = await call('/api/categories');
  const { items } = await res.json();
  assert.ok(items.every((c) => c.name !== 'Hidden'));
  assert.ok(items.some((c) => c.slug === 'cappuccino-and-latte'));
});

test('contact form stores a message and ignores the honeypot', async () => {
  const real = await call('/api/contact', { method: 'POST', body: { name: 'Sara', email: 'sara@example.com', message: 'Do you open on Sundays?' } });
  assert.equal(real.status, 201);

  const bot = await call('/api/contact', { method: 'POST', body: { name: 'Bot', email: 'bot@example.com', message: 'Buy cheap links now!', website: 'http://spam' } });
  assert.equal(bot.status, 201);

  assert.equal(state.contactMessages.length, 1, 'bot submission must not be stored');
  assert.equal(state.contactMessages[0].email, 'sara@example.com');
});

test('logout clears the session cookie', async () => {
  const res = await call('/api/auth/logout', { method: 'POST', cookie: sessionCookie });
  assert.equal(res.status, 204);
  assert.match(res.headers.get('set-cookie'), /buna_session=;/);
});

test('admin actions are written to the activity log', async () => {
  const actions = state.activity.map((a) => a.action);
  assert.ok(actions.includes('auth.login'));
  assert.ok(actions.includes('category.create'));
});
