import { Router } from 'express';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import { categoryRoutes, productRoutes, galleryRoutes } from './catalog.routes.js';
import { contentRoutes, settingsRoutes, hoursRoutes, contactRoutes } from './site.routes.js';
import { getSitemap } from '../controllers/site.controller.js';

const api = Router();

api.get('/health', (_req, res) => res.json({ ok: true, service: 'buna-coffee-api' }));
api.get('/sitemap.xml', getSitemap);

api.use('/auth', authRoutes);
api.use('/admin', adminRoutes);
api.use('/categories', categoryRoutes);
api.use('/products', productRoutes);
api.use('/gallery', galleryRoutes);
api.use('/content', contentRoutes);
api.use('/settings', settingsRoutes);
api.use('/hours', hoursRoutes);
api.use('/contact', contactRoutes);

export default api;
