import bcrypt from 'bcryptjs';
import { db } from '../lib/prisma.js';
import { env, cloudinaryConfigured } from '../config/env.js';
import { HttpError } from '../lib/HttpError.js';
import { uploadMedia as uploadToCloudinary, createUploadSignature } from '../lib/cloudinary.js';
import { logActivity } from '../services/activity.js';

export async function dashboard(_req, res) {
  const dbStart = Date.now();
  await db.$queryRaw`SELECT 1`;
  const dbLatencyMs = Date.now() - dbStart;

  const [
    products, available, featured, categories, activeCategories,
    gallery, publishedSections, totalMessages, unreadMessages, recent,
  ] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { isAvailable: true } }),
    db.product.count({ where: { isFeatured: true } }),
    db.category.count(),
    db.category.count({ where: { isActive: true } }),
    db.galleryImage.count(),
    db.websiteContent.count(),
    db.contactMessage.count(),
    db.contactMessage.count({ where: { isRead: false } }),
    db.activityLog.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { admin: { select: { name: true } } } }),
  ]);
  res.json({
    stats: {
      products,
      availableProducts: available,
      unavailableProducts: products - available,
      featuredProducts: featured,
      totalCategories: categories,
      activeCategories,
      galleryImages: gallery,
      publishedSections,
      totalMessages,
      unreadMessages,
    },
    health: {
      database: 'connected',
      dbLatencyMs,
      mediaStorage: cloudinaryConfigured ? 'configured' : 'missing_keys',
      environment: env.nodeEnv,
      uptimeSeconds: Math.round(process.uptime()),
    },
    recentActivity: recent.map((a) => ({
      id: a.id, action: a.action, entityType: a.entityType, summary: a.summary, createdAt: a.createdAt, by: a.admin?.name ?? 'System',
    })),
  });
}

export async function listActivityLogs(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(50, Math.max(5, parseInt(req.query.pageSize, 10) || 25));
  const action = (req.query.action || '').toString().trim();
  const q = (req.query.q || '').toString().trim();
  const where = {
    ...(action ? { action: { startsWith: action } } : {}),
    ...(q ? {
      OR: [
        { summary: { contains: q, mode: 'insensitive' } },
        { entityType: { contains: q, mode: 'insensitive' } },
        { action: { contains: q, mode: 'insensitive' } },
      ],
    } : {}),
  };
  const [rows, total] = await Promise.all([
    db.activityLog.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { id: true, name: true, email: true } } },
    }),
    db.activityLog.count({ where }),
  ]);
  res.json({
    items: rows.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      entityId: a.entityId,
      summary: a.summary,
      createdAt: a.createdAt,
      by: a.admin?.name ?? 'System',
      byEmail: a.admin?.email ?? null,
    })),
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  });
}

export async function bulkProductAvailability(req, res) {
  const { ids, isAvailable } = req.body;
  const result = await db.product.updateMany({
    where: { id: { in: ids } },
    data: { isAvailable },
  });
  await logActivity({
    adminId: req.admin.id,
    action: 'product.bulk_update',
    entityType: 'Product',
    summary: `${result.count} item(s) marked ${isAvailable ? 'available' : 'unavailable'}`,
  });
  res.json({ updated: result.count, isAvailable });
}

export async function uploadMedia(req, res) {
  const { dataUrl, folder } = req.body;
  const { url, publicId, resourceType } = await uploadToCloudinary(dataUrl, folder);
  await logActivity({ adminId: req.admin.id, action: 'media.upload', entityType: 'Media', entityId: publicId, summary: `${folder} (${resourceType})` });
  res.status(201).json({ url, publicId, resourceType });
}

export async function getUploadSignature(req, res) {
  const folder = ['products', 'categories', 'gallery', 'content'].includes(req.body?.folder)
    ? req.body.folder
    : 'content';
  res.json(createUploadSignature(folder));
}

export async function listMediaLibrary(req, res) {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const typeFilter = (req.query.type || 'all').toString().trim();

  const [products, categories, gallery, content] = await Promise.all([
    db.product.findMany({ where: { imageUrl: { not: null } }, select: { id: true, name: true, imageUrl: true, imagePublicId: true, updatedAt: true } }),
    db.category.findMany({ where: { imageUrl: { not: null } }, select: { id: true, name: true, imageUrl: true, imagePublicId: true, updatedAt: true } }),
    db.galleryImage.findMany({ select: { id: true, title: true, altText: true, imageUrl: true, imagePublicId: true, updatedAt: true } }),
    db.websiteContent.findMany({ select: { id: true, key: true, title: true, imageUrl: true, imagePublicId: true, videoUrl: true, updatedAt: true } }),
  ]);

  const assets = [];
  for (const p of products) {
    if (p.imageUrl) assets.push({ id: `product-${p.id}`, label: p.name, source: 'Product', type: 'image', url: p.imageUrl, publicId: p.imagePublicId, updatedAt: p.updatedAt });
  }
  for (const c of categories) {
    if (c.imageUrl) assets.push({ id: `category-${c.id}`, label: c.name, source: 'Category', type: 'image', url: c.imageUrl, publicId: c.imagePublicId, updatedAt: c.updatedAt });
  }
  for (const g of gallery) {
    if (g.imageUrl) assets.push({ id: `gallery-${g.id}`, label: g.title || g.altText || 'Gallery image', source: 'Gallery', type: 'image', url: g.imageUrl, publicId: g.imagePublicId, updatedAt: g.updatedAt });
  }
  for (const w of content) {
    if (w.imageUrl) assets.push({ id: `content-img-${w.id}`, label: `${w.key} (image)`, source: 'Content', type: 'image', url: w.imageUrl, publicId: w.imagePublicId, updatedAt: w.updatedAt });
    if (w.videoUrl) assets.push({ id: `content-vid-${w.id}`, label: `${w.key} (video)`, source: 'Content', type: 'video', url: w.videoUrl, publicId: null, updatedAt: w.updatedAt });
  }

  const filtered = assets
    .filter((a) => (typeFilter === 'all' ? true : a.type === typeFilter))
    .filter((a) => (!q ? true : a.label.toLowerCase().includes(q) || a.source.toLowerCase().includes(q) || a.url.toLowerCase().includes(q)))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  res.json({
    items: filtered,
    summary: {
      total: assets.length,
      images: assets.filter((a) => a.type === 'image').length,
      videos: assets.filter((a) => a.type === 'video').length,
      cloudinaryConfigured,
    },
  });
}

export async function exportBackup(req, res) {
  const [categories, products, gallery, content, settings, hours, messages] = await Promise.all([
    db.category.findMany({ orderBy: { displayOrder: 'asc' } }),
    db.product.findMany({ orderBy: { displayOrder: 'asc' } }),
    db.galleryImage.findMany({ orderBy: { displayOrder: 'asc' } }),
    db.websiteContent.findMany(),
    db.siteSetting.findMany(),
    db.openingHour.findMany({ orderBy: { dayOfWeek: 'asc' } }),
    db.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  await logActivity({
    adminId: req.admin.id,
    action: 'backup.export',
    entityType: 'System',
    summary: `Exported JSON backup (${products.length} products, ${categories.length} categories, ${messages.length} messages)`,
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    exportedBy: req.admin.email,
    schemaVersion: '1.0',
    data: { categories, products, gallery, content, settings, hours, messages },
  };
  res.setHeader('Content-Disposition', `attachment; filename="buna-coffee-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(payload);
}

// ---------- Users (super admin only; no public registration) ----------

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, isActive: u.isActive, lastLoginAt: u.lastLoginAt });

export async function listUsers(_req, res) {
  const rows = await db.adminUser.findMany({ orderBy: { createdAt: 'asc' } });
  res.json({ items: rows.map(publicUser) });
}

export async function createUser(req, res) {
  const { email, name, password, role } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.adminUser.create({ data: { email, name, role, passwordHash } });
  await logActivity({ adminId: req.admin.id, action: 'user.create', entityType: 'AdminUser', entityId: user.id, summary: `${email} (${role})` });
  res.status(201).json({ item: publicUser(user) });
}

export async function updateUser(req, res) {
  const { id } = req.params;
  const { password, ...rest } = req.body;
  const isSelf = id === req.admin.id;

  if (isSelf && (rest.isActive === false || (rest.role && rest.role !== req.admin.role))) {
    throw new HttpError(400, 'You cannot deactivate or demote your own account.');
  }

  const data = { ...rest };
  if (password) data.passwordHash = await bcrypt.hash(password, 12);

  const user = await db.adminUser.update({ where: { id }, data });
  await logActivity({ adminId: req.admin.id, action: 'user.update', entityType: 'AdminUser', entityId: id, summary: user.email });
  res.json({ item: publicUser(user) });
}
