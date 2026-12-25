import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import {
  categorySchema, categoryUpdateSchema, productSchema, productUpdateSchema, gallerySchema, galleryUpdateSchema,
} from '../validators/schemas.js';
import * as c from '../controllers/catalog.controller.js';

export const categoryRoutes = Router();
categoryRoutes.get('/', c.listPublicCategories);
categoryRoutes.post('/', requireAuth, validate(categorySchema), c.createCategory);
categoryRoutes.put('/:id', requireAuth, validate(categoryUpdateSchema), c.updateCategory);
categoryRoutes.delete('/:id', requireAuth, c.deleteCategory);

export const productRoutes = Router();
productRoutes.get('/', c.listPublicProducts);
productRoutes.get('/:id', c.getPublicProduct);
productRoutes.post('/', requireAuth, validate(productSchema), c.createProduct);
productRoutes.put('/:id', requireAuth, validate(productUpdateSchema), c.updateProduct);
productRoutes.delete('/:id', requireAuth, c.deleteProduct);

export const galleryRoutes = Router();
galleryRoutes.get('/', c.listPublicGallery);
galleryRoutes.post('/', requireAuth, validate(gallerySchema), c.createGalleryImage);
galleryRoutes.put('/:id', requireAuth, validate(galleryUpdateSchema), c.updateGalleryImage);
galleryRoutes.delete('/:id', requireAuth, c.deleteGalleryImage);
