# Deployment

Target: frontend on **Vercel**, API on **Render**, database on a **managed PostgreSQL** service, images on **Cloudinary**.

## 1. Database
1. Create a managed PostgreSQL instance (Render, Neon, or Supabase).
2. Copy its connection string into `DATABASE_URL`.
3. **Generate and commit the first migration** (once, locally). The deploy command runs `prisma migrate deploy`, which needs a migration in the repo:
   ```bash
   cd server && npx prisma migrate dev --name init
   git add prisma/migrations && git commit -m "Add initial migration"
   ```

## 2. API (Render)
1. Create a Web Service from this repo, or use `server/render.yaml` as a blueprint.
2. Root directory: `server`. Build: `npm ci && npx prisma generate`. Start: `npx prisma migrate deploy && node src/index.js`.
3. Set environment variables:
   - `NODE_ENV=production`
   - `DATABASE_URL`
   - `JWT_SECRET` (at least 32 random characters)
   - `CLIENT_URL=https://YOUR-FRONTEND-DOMAIN` (comma-separate preview domains if needed)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Health check: `GET /api/health` should return `{"ok":true,...}`.

Production cookies are `Secure` and `SameSite=None`, so the API must be served over HTTPS, and `CLIENT_URL` must match the frontend origin exactly.

## 3. Seed the first admin (once, locally or from a Render shell)
```bash
cd server
npm run db:seed        # uses SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD
```
Sign in at `/admin/login`, then change the password under **Account**.

## 4. Frontend (Vercel)
1. Import the repo, set the root directory to `client`.
2. Build command: `npm run build`. Output: `dist`.
3. Environment variables:
   - `VITE_API_URL=https://YOUR-API-DOMAIN/api`
   - `VITE_SITE_URL=https://YOUR-FRONTEND-DOMAIN`
4. `client/vercel.json` already rewrites client routes to `index.html` and sets basic security headers.

## 5. After launch
- Replace `YOURDOMAIN.com` in `client/index.html`, `client/public/robots.txt`, and `client/public/sitemap.xml`.
- The QR code should point to `https://YOUR-FRONTEND-DOMAIN/menu`. Generate it once; it never needs regenerating.
- Replace sample menu content, contact details, and opening hours from the admin dashboard.
- Run through `TESTING.md` on the live URLs.

## Rollback
Render and Vercel both keep previous deploys. Use "Rollback" on the previous successful deploy. Database migrations are forward-only, so take a database backup before deploying schema changes.
