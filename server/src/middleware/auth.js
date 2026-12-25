import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { db } from '../lib/prisma.js';
import { HttpError } from '../lib/HttpError.js';

export const COOKIE_NAME = 'buna_session';

// Verifies the session cookie, reloads the user (so deactivated accounts lose access immediately),
// and attaches req.admin.
export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new HttpError(401, 'Authentication required.');

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      throw new HttpError(401, 'Your session has expired. Please sign in again.');
    }

    const user = await db.adminUser.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });
    if (!user || !user.isActive) throw new HttpError(401, 'Authentication required.');

    req.admin = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(new HttpError(403, 'You do not have permission to do that.'));
    }
    return next();
  };
}
