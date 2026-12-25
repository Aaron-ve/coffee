import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { contentSchema, settingsSchema, hoursSchema, contactSchema } from '../validators/schemas.js';
import * as s from '../controllers/site.controller.js';

export const contentRoutes = Router();
contentRoutes.get('/', s.getContent);
contentRoutes.put('/', requireAuth, validate(contentSchema), s.upsertContent);

export const settingsRoutes = Router();
settingsRoutes.get('/', s.getSettings);
settingsRoutes.put('/', requireAuth, validate(settingsSchema), s.updateSettings);

export const hoursRoutes = Router();
hoursRoutes.get('/', s.getHours);
hoursRoutes.put('/', requireAuth, validate(hoursSchema), s.updateHours);

export const contactRoutes = Router();
contactRoutes.post('/', contactLimiter, validate(contactSchema), s.createContactMessage);
