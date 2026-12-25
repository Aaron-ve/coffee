// Categories, products, and gallery: public reads and admin writes.
import { db } from '../lib/prisma.js';
import { HttpError } from '../lib/HttpError.js';
import { slugify } from '../lib/slugify.js';
import { destroyImage } from '../lib/cloudinary.js';
import { logActivity } from '../services/activity.js';
import { mapProduct, mapGalleryImage } from '../services/mappers.js';

const pageParams = (query, max = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const pageSize = Math.min(max, Math.max(1, parseInt(query.pageSize, 10) || 24));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
};

const pagination = (page, pageSize, total) => ({
  page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)),
});

// ---------- Categories ----------

export async function listPublicCategories(_req, res) {
  const items = await db.category.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' } });
  res.json({ items: items.map(({ id, slug, name, description, imageUrl, displayOrder }) => ({ id, slug, name, description, imageUrl, displayOrder })) });
}

export async function listAdminCategories(_req, res) {
  const items = await db.category.findMany({
    orderBy: { displayOrder: 'asc' },
    include: { _count: { select: { products: true } } },
  });
  res.json({ items: items.map((c) => ({ ...c, productCount: c._count.products })) });
}

export async function createCategory(req, res) {
  const data = req.body;
  const slug = data.slug || slugify(data.name);
  const category = await db.category.create({ data: { ...data, slug } });
  await logActivity({ adminId: req.admin.id, action: 'category.create', entityType: 'Category', entityId: category.id, summary: category.name });
  res.status(201).json({ item: category });
}

export async function updateCategory(req, res) {
  const { id } = req.params;
  // The slug is only changed when explicitly sent, so existing URLs stay stable.
  const category = await db.category.update({ where: { id }, data: req.body });
  await logActivity({ adminId: req.admin.id, action: 'category.update', entityType: 'Category', entityId: id, summary: category.name });
  res.json({ item: category });
}

export async function deleteCategory(req, res) {
  const { id } = req.params;
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new HttpError(409, `This category has ${count} product${count === 1 ? '' : 's'}. Move or delete them first, or mark the category inactive.`);
  }
  const category = await db.category.delete({ where: { id } });
  await destroyImage(category.imagePublicId);
  await logActivity({ adminId: req.admin.id, action: 'category.delete', entityType: 'Category', entityId: id, summary: category.name });
  res.status(204).end();
}

// ---------- Products ----------

export async function listPublicProducts(req, res) {
  const { page, pageSize, skip, take } = pageParams(req.query, 200);
  const q = (req.query.q || '').toString().trim();
  const categorySlug = (req.query.category || '').toString().trim();
  const where = {
    category: { isActive: true, ...(categorySlug ? { slug: categorySlug } : {}) },
    ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] } : {}),
  };
  const [rows, total, categories] = await Promise.all([
    db.product.findMany({
      where, skip, take, include: { category: true },
      orderBy: [{ category: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }],
    }),
    db.product.count({ where }),
    db.category.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' }, select: { name: true } }),
  ]);
  res.json({
    items: rows.map(mapProduct),
    categories: categories.map((c) => c.name),
    pagination: pagination(page, pageSize, total),
  });
}

export async function getPublicProduct(req, res) {
  const product = await db.product.findFirst({
    where: { OR: [{ id: req.params.id }, { slug: req.params.id }], category: { isActive: true } },
    include: { category: true },
  });
  if (!product) throw new HttpError(404, 'Product not found.');
  res.json({ item: mapProduct(product) });
}

export async function listAdminProducts(req, res) {
  const { page, pageSize, skip, take } = pageParams(req.query);
  const q = (req.query.q || '').toString().trim();
  const categoryId = (req.query.categoryId || '').toString().trim();
  const where = {
    ...(categoryId ? { categoryId } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q, mode: 'insensitive' } }] } : {}),
  };
  const [rows, total] = await Promise.all([
    db.product.findMany({ where, skip, take, include: { category: true }, orderBy: [{ category: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }] }),
    db.product.count({ where }),
  ]);
  res.json({ items: rows.map(mapProduct), pagination: pagination(page, pageSize, total) });
}

export async function createProduct(req, res) {
  const data = req.body;
  const slug = data.slug || slugify(data.name);
  const product = await db.product.create({ data: { ...data, slug }, include: { category: true } });
  await logActivity({ adminId: req.admin.id, action: 'product.create', entityType: 'Product', entityId: product.id, summary: product.name });
  res.status(201).json({ item: mapProduct(product) });
}

export async function updateProduct(req, res) {
  const { id } = req.params;
  const before = await db.product.findUnique({ where: { id }, select: { imagePublicId: true } });
  const product = await db.product.update({ where: { id }, data: req.body, include: { category: true } });
  // If the image was replaced, remove the old file from Cloudinary (best effort).
  if (before?.imagePublicId && req.body.imagePublicId !== undefined && req.body.imagePublicId !== before.imagePublicId) {
    await destroyImage(before.imagePublicId);
  }
  await logActivity({ adminId: req.admin.id, action: 'product.update', entityType: 'Product', entityId: id, summary: product.name });
  res.json({ item: mapProduct(product) });
}

export async function deleteProduct(req, res) {
  const { id } = req.params;
  const product = await db.product.delete({ where: { id } });
  await destroyImage(product.imagePublicId);
  await logActivity({ adminId: req.admin.id, action: 'product.delete', entityType: 'Product', entityId: id, summary: product.name });
  res.status(204).end();
}

// ---------- Gallery ----------

export async function listPublicGallery(_req, res) {
  const rows = await db.galleryImage.findMany({ where: { isPublished: true }, orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }] });
  res.json({ items: rows.map(mapGalleryImage) });
}

export async function listAdminGallery(_req, res) {
  const rows = await db.galleryImage.findMany({ orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }] });
  res.json({
    items: rows.map((g) => ({
      ...mapGalleryImage(g),
      title: g.title,
      altText: g.altText,
      imageUrl: g.imageUrl,
      imagePublicId: g.imagePublicId,
      displayOrder: g.displayOrder,
      isPublished: g.isPublished,
    })),
  });
}

export async function createGalleryImage(req, res) {
  const image = await db.galleryImage.create({ data: req.body });
  await logActivity({ adminId: req.admin.id, action: 'gallery.create', entityType: 'GalleryImage', entityId: image.id, summary: image.altText });
  res.status(201).json({ item: mapGalleryImage(image) });
}

export async function updateGalleryImage(req, res) {
  const { id } = req.params;
  const image = await db.galleryImage.update({ where: { id }, data: req.body });
  await logActivity({ adminId: req.admin.id, action: 'gallery.update', entityType: 'GalleryImage', entityId: id, summary: image.altText });
  res.json({ item: mapGalleryImage(image) });
}

export async function deleteGalleryImage(req, res) {
  const { id } = req.params;
  const image = await db.galleryImage.delete({ where: { id } });
  await destroyImage(image.imagePublicId);
  await logActivity({ adminId: req.admin.id, action: 'gallery.delete', entityType: 'GalleryImage', entityId: id, summary: image.altText });
  res.status(204).end();
}
