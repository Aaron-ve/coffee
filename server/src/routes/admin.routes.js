// Every route here requires a signed-in admin. Role checks are applied per route.
import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { bulkAvailabilitySchema, messageUpdateSchema, uploadSchema, userCreateSchema, userUpdateSchema } from '../validators/schemas.js';
import * as admin from '../controllers/admin.controller.js';
import * as c from '../controllers/catalog.controller.js';
import * as s from '../controllers/site.controller.js';

const r = Router();
r.use(requireAuth);

r.get('/dashboard', admin.dashboard);
r.get('/activity', admin.listActivityLogs);

r.get('/categories', c.listAdminCategories);
r.get('/products', c.listAdminProducts);
r.post('/products/bulk-availability', validate(bulkAvailabilitySchema), admin.bulkProductAvailability);
r.get('/gallery', c.listAdminGallery);

r.get('/messages', s.listContactMessages);
r.patch('/messages/:id', validate(messageUpdateSchema), s.updateContactMessage);

r.get('/media', admin.listMediaLibrary);
r.post('/uploads', validate(uploadSchema), admin.uploadMedia);
r.post('/uploads/signature', admin.getUploadSignature);

r.get('/backup', requireRole('SUPER_ADMIN'), admin.exportBackup);

r.get('/users', requireRole('SUPER_ADMIN'), admin.listUsers);
r.post('/users', requireRole('SUPER_ADMIN'), validate(userCreateSchema), admin.createUser);
r.patch('/users/:id', requireRole('SUPER_ADMIN'), validate(userUpdateSchema), admin.updateUser);

export default r;
