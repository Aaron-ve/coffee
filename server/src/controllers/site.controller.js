// Website content, settings, opening hours, and contact messages.
import { db } from '../lib/prisma.js';
import { HttpError } from '../lib/HttpError.js';
import { logActivity } from '../services/activity.js';

// ---------- Content (keyed sections: "hero", "story.intro", ...) ----------

export async function getContent(_req, res) {
  const rows = await db.websiteContent.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, { title: r.title, body: r.body, imageUrl: r.imageUrl, videoUrl: r.videoUrl }]));
  res.json({ items: map });
}

export async function upsertContent(req, res) {
  const { key, title, body, imageUrl, videoUrl } = req.body;
  const data = { title: title ?? null, body: body ?? null, imageUrl: imageUrl ?? null, videoUrl: videoUrl ?? null, updatedById: req.admin.id };
  const row = await db.websiteContent.upsert({ where: { key }, update: data, create: { key, ...data } });
  await logActivity({ adminId: req.admin.id, action: 'content.update', entityType: 'WebsiteContent', entityId: row.id, summary: key });
  res.json({ item: { key, title: row.title, body: row.body, imageUrl: row.imageUrl, videoUrl: row.videoUrl } });
}

// ---------- Settings (contact details, social links) ----------

export async function getSettings(_req, res) {
  const rows = await db.siteSetting.findMany();
  res.json({ values: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}

export async function updateSettings(req, res) {
  const entries = Object.entries(req.body.values);
  await Promise.all(
    entries.map(([key, value]) =>
      db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } }),
    ),
  );
  await logActivity({ adminId: req.admin.id, action: 'settings.update', entityType: 'SiteSetting', summary: entries.map(([k]) => k).join(', ') });
  return getSettings(req, res);
}

// ---------- Opening hours ----------

export async function getHours(_req, res) {
  const rows = await db.openingHour.findMany({ orderBy: { dayOfWeek: 'asc' } });
  res.json({ items: rows.map(({ dayOfWeek, opensAt, closesAt, isClosed }) => ({ dayOfWeek, opensAt, closesAt, isClosed })) });
}

export async function updateHours(req, res) {
  for (const d of req.body.days) {
    if (!d.isClosed && (!d.opensAt || !d.closesAt)) {
      throw new HttpError(400, 'Open days need both an opening and a closing time, or mark the day closed.');
    }
    if (!d.isClosed && d.opensAt >= d.closesAt) {
      throw new HttpError(400, 'Closing time must be after opening time.');
    }
  }
  await Promise.all(
    req.body.days.map((d) => {
      const data = { isClosed: d.isClosed, opensAt: d.isClosed ? null : d.opensAt, closesAt: d.isClosed ? null : d.closesAt };
      return db.openingHour.upsert({ where: { dayOfWeek: d.dayOfWeek }, update: data, create: { dayOfWeek: d.dayOfWeek, ...data } });
    }),
  );
  await logActivity({ adminId: req.admin.id, action: 'hours.update', entityType: 'OpeningHour' });
  return getHours(req, res);
}

// ---------- Contact messages ----------

export async function createContactMessage(req, res) {
  // Honeypot: real visitors never fill the hidden "website" field. Pretend success for bots.
  if (req.body.website) return res.status(201).json({ ok: true });
  const { name, email, message } = req.body;
  await db.contactMessage.create({ data: { name, email, message } });
  res.status(201).json({ ok: true });
}

export async function listContactMessages(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = 20;
  const q = (req.query.q || '').toString().trim();
  const filter = (req.query.filter || 'all').toString().trim();
  const where = {
    ...(filter === 'unread' ? { isRead: false } : filter === 'read' ? { isRead: true } : {}),
    ...(q ? {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { message: { contains: q, mode: 'insensitive' } },
      ],
    } : {}),
  };
  const [items, total, unread] = await Promise.all([
    db.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
    db.contactMessage.count({ where }),
    db.contactMessage.count({ where: { isRead: false } }),
  ]);
  res.json({ items, unread, pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) } });
}

export async function getSitemap(_req, res) {
  const canonicalSetting = await db.siteSetting.findUnique({ where: { key: 'seo.canonicalUrl' } });
  const baseUrl = (canonicalSetting?.value || 'https://bunacoffee.example').replace(/\/$/, '');
  const routes = ['', '/story', '/experience', '/menu', '/gallery', '/contact'];
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map((p) => `  <url><loc>${baseUrl}${p || '/'}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  res.type('application/xml').send(xml);
}

export async function updateContactMessage(req, res) {
  const item = await db.contactMessage.update({ where: { id: req.params.id }, data: { isRead: req.body.isRead } });
  res.json({ item });
}
