import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { loginSchema, passwordChangeSchema } from '../validators/schemas.js';
import * as auth from '../controllers/auth.controller.js';

const r = Router();
r.post('/login', loginLimiter, validate(loginSchema), auth.login);
r.post('/logout', auth.logout);
r.get('/me', requireAuth, auth.me);
r.put('/password', requireAuth, validate(passwordChangeSchema), auth.changePassword);
export default r;
