import bcrypt from 'bcryptjs';
import { db } from '../lib/prisma.js';
import { env, cloudinaryConfigured } from '../config/env.js';
import { HttpError } from '../lib/HttpError.js';
import { uploadMedia as uploadToCloudinary } from '../lib/cloudinary.js';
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
