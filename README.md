# BUNA COFFEE

Premium Ethiopian coffee brand website: a public site, a live digital menu at `/menu` (QR-ready), and a protected admin dashboard at `/admin`.

## Stack
- **Client:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide icons
- **Server:** Node.js 20+, Express 5, Prisma ORM, PostgreSQL, JWT in an HttpOnly cookie, bcrypt, Zod validation, Helmet, rate limiting
- **Media:** Cloudinary (server-side uploads, validated images only)

## Repository layout
```
client/                 React app: public site (/), admin (/admin)
  src/pages/            public pages
  src/admin/            admin shell, auth, pages, shared UI
  src/services/         API client and fallbacks
  src/context/          site-wide editable data (contact, hours, copy)
  public/               favicon, robots.txt, sitemap.xml
server/
  prisma/               schema, migrations folder, seed script
  src/routes/           API routes
  src/controllers/      request handlers
  src/middleware/       auth, validation, errors, rate limits
  src/validators/       Zod schemas (single source of input rules)
  src/services/         audit log, response mappers
  tests/                unit, HTTP, and auth-flow tests
DEPLOYMENT.md           hosting steps
TESTING.md              automated and manual QA checklist
.env.example            every environment variable, documented
```

## Quick start

Prerequisites: Node.js 20+, PostgreSQL 14+.

```bash
# 1. Environment
cp .env.example server/.env          # fill DATABASE_URL, JWT_SECRET, SEED_ADMIN_*

# 2. API
cd server
npm install
npx prisma migrate dev --name init   # creates the tables
npm run db:seed                      # creates the first admin + starter data
npm test                             # automated tests
npm run dev                          # http://localhost:4000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev                          # http://localhost:5173 (proxies /api to :4000)
```

Sign in at `http://localhost:5173/admin/login` with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## What is built
- **Public site:** home, Our Story, the Coffee Ceremony, digital menu with search, category filters, and product details, gallery with lightbox, contact page with a validated form, and a 404 page.
- **Admin:** overview with live stats and an activity feed; products (create, edit, delete, availability, featured, price, image upload); categories (create, edit, delete, reorder, activate); gallery (upload, publish, delete); site copy, contact details, and opening hours; contact messages; users (super admins only); account password change. Homepage hero content also supports an editable background image/poster URL and direct MP4/WebM video URL.
- **API:** auth (login, logout, me, password), categories, products, gallery, content, settings, hours, contact, admin dashboard, uploads, messages, and users. Admin routes require a valid session, and role checks are enforced on the server.

## Assumptions and open items
- **Prices are not invented.** Seeded products have no price (shown as "Price to be confirmed") and are marked as samples.
- **Brand facts are not invented.** Address, phone, email, hours, and social links are empty until the owner enters them.
- **Copy needs approval.** Story vision, mission, and values were drafted for the owner to review.
- **No public sign-up.** Admin accounts are created by a super admin or the seed script.
- **Photography** is placeholder artwork until real images are uploaded.
- **Migrations** are not committed yet. The schema was never applied to a live database during development, so generate the first migration with `npx prisma migrate dev --name init` and commit it before deploying (see `DEPLOYMENT.md`).

## Security summary
- Passwords are stored only as bcrypt hashes, and sign-in returns the same message whether the email or the password is wrong.
- Sessions use a signed JWT in an HttpOnly, SameSite cookie (Secure in production). Each request reloads the user, so deactivated accounts lose access immediately.
- Input is validated on the server with Zod. Uploads accept only JPG, PNG, WebP, and GIF, up to 5 MB.
- Sign-in and contact endpoints are rate-limited. Helmet sets security headers. Stack traces never reach the browser in production.
- Secrets live in server environment variables only. Nothing with the `VITE_` prefix is secret.


## Homepage video editing
In `/admin/content` → `Site copy` → `Homepage hero`, a super admin or editor can set a background image URL and a direct MP4/WebM video URL. The public homepage automatically plays the muted, looping, inline video and uses the image URL as its poster/fallback. Host video files on a proper media CDN (such as Cloudinary) and paste the direct secure video URL. Do not paste a normal webpage/share URL.

If you already deployed the original database schema, apply a migration after updating the code: `cd server`, then `npx prisma migrate dev --name add_hero_video_url`.
