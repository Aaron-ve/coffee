import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { db } from '../lib/prisma.js';
import { HttpError } from '../lib/HttpError.js';
import { COOKIE_NAME } from '../middleware/auth.js';
import { logActivity } from '../services/activity.js';

// Used to keep response time similar when the email does not exist (prevents account enumeration).
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO3gd0uz.VxX7Fdg5bQJvOUb3TzF1lX0a';

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  // Cross-site cookies (separate frontend and API domains) need SameSite=None; Secure in production.
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
});

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role });

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await db.adminUser.findUnique({ where: { email } });

  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.isActive || !valid) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
  res.cookie(COOKIE_NAME, token, cookieOptions());

  await db.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await logActivity({ adminId: user.id, action: 'auth.login', entityType: 'AdminUser', entityId: user.id });

  res.json({ user: publicUser(user) });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.status(204).end();
}

export async function me(req, res) {
  res.json({ user: publicUser(req.admin) });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await db.adminUser.findUnique({ where: { id: req.admin.id } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Your current password is incorrect.', { currentPassword: ['Incorrect password.'] });
  }
  if (currentPassword === newPassword) {
    throw new HttpError(400, 'Choose a password that is different from the current one.');
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash } });
  await logActivity({ adminId: user.id, action: 'auth.password_change', entityType: 'AdminUser', entityId: user.id });
  res.json({ ok: true });
}
