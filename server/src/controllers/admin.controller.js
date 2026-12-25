import bcrypt from 'bcryptjs';
import { db } from '../lib/prisma.js';
import { HttpError } from '../lib/HttpError.js';
import { uploadMedia as uploadToCloudinary } from '../lib/cloudinary.js';
import { logActivity } from '../services/activity.js';

export async function dashboard(_req, res) {
  const [products, available, featured, categories, gallery, unreadMessages, recent] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { isAvailable: true } }),
    db.product.count({ where: { isFeatured: true } }),
    db.category.count({ where: { isActive: true } }),
    db.galleryImage.count(),
    db.contactMessage.count({ where: { isRead: false } }),
    db.activityLog.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { admin: { select: { name: true } } } }),
  ]);
  res.json({
    stats: {
      products,
      availableProducts: available,
      unavailableProducts: products - available,
      featuredProducts: featured,
      activeCategories: categories,
      galleryImages: gallery,
      unreadMessages,
    },
    recentActivity: recent.map((a) => ({
      id: a.id, action: a.action, entityType: a.entityType, summary: a.summary, createdAt: a.createdAt, by: a.admin?.name ?? 'System',
    })),
  });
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
