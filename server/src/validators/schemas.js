import { z } from 'zod';

const optionalText = (max) => z.string().trim().max(max).nullish();
const slugField = z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and hyphens.').max(120);
const timeField = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:mm format.');
const imageUrl = z.string().url().max(500);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8, 'Use at least 8 characters.').max(200),
});

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugField.optional(),
  description: optionalText(500),
  imageUrl: imageUrl.nullish(),
  imagePublicId: optionalText(200),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});
export const categoryUpdateSchema = categorySchema.partial();

export const productSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: slugField.optional(),
  description: optionalText(2000),
  priceEtb: z.number().int().min(0).max(10_000_000).nullish(),
  imageUrl: imageUrl.nullish(),
  imagePublicId: optionalText(200),
  dietaryInfo: optionalText(200),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isSample: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  categoryId: z.string().min(1),
});
export const productUpdateSchema = productSchema.partial();

export const gallerySchema = z.object({
  title: optionalText(160),
  altText: z.string().trim().min(3, 'Describe the image for screen readers.').max(250),
  imageUrl: imageUrl,
  imagePublicId: optionalText(200),
  collection: optionalText(80),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

export const galleryUpdateSchema = gallerySchema.partial();

export const contentSchema = z.object({
  key: z.string().trim().regex(/^[a-z][a-z.]{1,58}[a-z]$/, 'Invalid content key.'),
  title: optionalText(200),
  body: optionalText(20000),
  imageUrl: imageUrl.nullish(),
  videoUrl: z.string().url().max(1000).nullish(),
});

// Only these keys can be written through the settings API.
export const SETTING_KEYS = [
  'contact.phone', 'contact.email', 'contact.address', 'contact.mapsEmbedUrl',
  'social.instagram', 'social.facebook', 'social.tiktok',
  'site.name', 'site.logoUrl', 'site.faviconUrl', 'site.announcement', 'site.footerTagline',
  'seo.title', 'seo.description', 'seo.canonicalUrl', 'seo.ogImageUrl', 'seo.robots',
];
export const settingsSchema = z.object({
  values: z.record(z.enum(SETTING_KEYS), z.string().max(500)),
});

export const hoursSchema = z.object({
  days: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      isClosed: z.boolean(),
      opensAt: timeField.nullish(),
      closesAt: timeField.nullish(),
    }),
  ).length(7),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200).optional(), // honeypot: real visitors leave it empty; the controller checks it
});

export const uploadSchema = z.object({
  dataUrl: z.string()
    .regex(/^data:(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime));base64,/, 'Upload a JPG, PNG, WebP, GIF image or an MP4/WebM video.')
    .refine((s) => (s.startsWith('data:video/') ? s.length <= 29_000_000 : s.length <= 7_000_000), 'Images must be 5 MB or smaller; videos must be 20 MB or smaller.'),
  folder: z.enum(['products', 'categories', 'gallery', 'content']),
});

export const userCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  name: z.string().trim().min(1).max(120),
  password: z.string().min(8, 'Use at least 8 characters.').max(200),
  role: z.enum(['SUPER_ADMIN', 'EDITOR']).default('EDITOR'),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  role: z.enum(['SUPER_ADMIN', 'EDITOR']).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8, 'Use at least 8 characters.').max(200).optional(),
});

export const messageUpdateSchema = z.object({ isRead: z.boolean() });

export const bulkAvailabilitySchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(100),
  isAvailable: z.boolean(),
});
