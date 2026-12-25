import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/lib/slugify.js';
import {
  loginSchema, productSchema, contactSchema, hoursSchema, uploadSchema, passwordChangeSchema, settingsSchema,
  bulkAvailabilitySchema, contentSchema,
} from '../src/validators/schemas.js';

test('slugify produces URL-safe slugs', () => {
  assert.equal(slugify('Cappuccino and Latte'), 'cappuccino-and-latte');
  assert.equal(slugify('  Café Crème!  '), 'cafe-creme');
  assert.equal(slugify('Food & Snacks'), 'food-and-snacks');
  assert.equal(slugify('!!!'), '');
});

test('login schema normalises email and rejects bad input', () => {
  const ok = loginSchema.parse({ email: ' Admin@Example.COM ', password: 'x' });
  assert.equal(ok.email, 'admin@example.com');
  assert.throws(() => loginSchema.parse({ email: 'nope', password: 'x' }));
});

test('product schema accepts unset price and rejects negative or float prices', () => {
  const base = { name: 'Espresso', categoryId: 'cat1' };
  assert.equal(productSchema.parse({ ...base, priceEtb: null }).priceEtb, null);
  assert.equal(productSchema.parse(base).isAvailable, true);
  assert.throws(() => productSchema.parse({ ...base, priceEtb: -5 }));
  assert.throws(() => productSchema.parse({ ...base, priceEtb: 12.5 }));
});

test('contact schema enforces minimum lengths', () => {
  const ok = { name: 'Abebe', email: 'a@b.co', message: 'Hello there, nice café.' };
  assert.ok(contactSchema.parse(ok));
  assert.throws(() => contactSchema.parse({ ...ok, message: 'short' }));
  // A filled honeypot is accepted by the schema and silently dropped by the controller.
  assert.ok(contactSchema.parse({ ...ok, website: 'spam' }));
});

test('hours schema requires exactly seven days with valid HH:mm', () => {
  const day = (dayOfWeek) => ({ dayOfWeek, isClosed: false, opensAt: '08:00', closesAt: '18:00' });
  const days = [0, 1, 2, 3, 4, 5, 6].map(day);
  assert.ok(hoursSchema.parse({ days }));
  assert.throws(() => hoursSchema.parse({ days: days.slice(0, 6) }));
  assert.throws(() => hoursSchema.parse({ days: [...days.slice(0, 6), { ...day(6), opensAt: '8am' }] }));
});

test('upload schema accepts only image data URLs', () => {
  assert.ok(uploadSchema.parse({ dataUrl: 'data:image/png;base64,iVBORw0KGgo=', folder: 'products' }));
  assert.throws(() => uploadSchema.parse({ dataUrl: 'data:text/html;base64,PGgxPg==', folder: 'products' }));
  assert.throws(() => uploadSchema.parse({ dataUrl: 'data:image/png;base64,iVBORw0KGgo=', folder: 'other' }));
});

test('password change requires an 8+ character new password', () => {
  assert.throws(() => passwordChangeSchema.parse({ currentPassword: 'old', newPassword: 'short' }));
  assert.ok(passwordChangeSchema.parse({ currentPassword: 'old', newPassword: 'long-enough-password' }));
});

test('settings schema only accepts whitelisted keys', () => {
  assert.ok(settingsSchema.parse({ values: { 'contact.phone': '+251 00 000 0000' } }));
  assert.ok(settingsSchema.parse({ values: { 'seo.title': 'BUNA COFFEE', 'site.announcement': 'Open daily' } }));
  assert.throws(() => settingsSchema.parse({ values: { 'admin.secret': 'x' } }));
});

test('bulk availability schema validates product id list and boolean flag', () => {
  assert.ok(bulkAvailabilitySchema.parse({ ids: ['p1', 'p2'], isAvailable: false }));
  assert.throws(() => bulkAvailabilitySchema.parse({ ids: [], isAvailable: true }));
});

test('content schema accepts homepage layout JSON payloads', () => {
  const payload = { key: 'home.layout', title: 'Homepage Layout', body: JSON.stringify([{ id: 'hero', visible: true, heading: 'BUNA' }]) };
  assert.ok(contentSchema.parse(payload));
  assert.throws(() => contentSchema.parse({ key: 'INVALID KEY!', body: 'nope' }));
});
