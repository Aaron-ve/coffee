# Buna Coffee Admin Upgrade

This update preserves the existing React/Express/Prisma architecture and adds editable homepage hero media.

## Existing admin access
- `/admin` is protected by the existing HttpOnly-cookie authentication.
- The seeded `SUPER_ADMIN` can manage admin users and all existing admin modules.
- Editors can manage the existing content/catalog modules; user administration remains super-admin-only.
- Products, categories, gallery, content/settings, messages, and account management were already present in this codebase.

## New homepage video control
Go to Admin → Content & Settings → Site copy → Homepage hero. Set the hero image/poster URL and/or direct MP4/WebM video URL, then save. If a video URL is set, the public homepage plays it muted, looped, and inline. If no video URL is set, the homepage uses the image URL or built-in fallback image.

## Database migration
`WebsiteContent.videoUrl` is a new nullable column. For a fresh database, run the existing initial migration workflow. For an already initialized database, from `server/` run:

```bash
npx prisma migrate dev --name add_hero_video_url
```

Then regenerate Prisma client (normally run automatically by Prisma migration).

## Video hosting
The current upload API is image-only. Host video files on a video-capable CDN/storage provider and paste a direct HTTPS MP4/WebM asset URL in the hero video field.

## Menu Management addition
- Added a dedicated `/admin/menu` route and sidebar entry named **Menu Management**.
- Reuses the existing authenticated product CRUD interface and existing Product/Category database models and API endpoints; no duplicate menu database was introduced.
- Administrators can add, edit, delete, search, filter by category, update ETB prices, upload/replace product images, set display order, mark featured items, and toggle availability.
- Public `/menu` continues to read the same product and category API, so saved menu-item changes flow to the digital menu.
- Existing `/admin/products` route remains as a compatibility alias.
