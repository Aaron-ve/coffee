# Testing

## Automated (run before every deploy)

```bash
cd server && npm test        # 27 tests: validation, HTTP layer, auth flow, write flow
cd client && npm run build   # production build must succeed with no errors
```

What the server tests cover:
- **Unit:** slugs, validation rules (prices, hours, uploads, passwords, settings whitelist, contact).
- **HTTP layer:** health, security headers, JSON 404s, malformed JSON, 401 on every admin route, 400 before any database call.
- **Auth and writes (in-memory database):** wrong password and unknown email return the same message, session cookie is `HttpOnly` and `SameSite`, tampered cookies are rejected, anonymous writes are blocked, duplicate slugs return 409, inactive categories are hidden publicly, honeypot bots are silently dropped, logout clears the cookie, and admin actions are logged.

**What the automated tests do not cover:** the Prisma queries themselves. Those run against a real database, so run the manual checks below against a staging database before going live.

## Database (run once against a real PostgreSQL)

```bash
cd server
npx prisma validate
npx prisma migrate dev --name init
npm run db:seed
```

Expected: the migration creates all tables, including `ContactMessage`, and the seed reports the admin, ten categories, two sample products, and empty settings.

## Manual QA checklist

Run on a staging deployment with a real database.

**Public site**
- [ ] Every route loads: `/`, `/story`, `/experience`, `/menu`, `/gallery`, `/contact`, and an unknown path shows the 404 page.
- [ ] Navigation works on desktop and mobile. The mobile menu opens, closes with the ✕ button and Escape, and locks background scrolling.
- [ ] Hero CTAs go to `/menu` and `/story`.
- [ ] No horizontal scrolling at 360px, 768px, 1280px, and 1920px widths.
- [ ] Motion is disabled when the OS "reduce motion" setting is on.

**Menu and QR**
- [ ] `/menu` lists products grouped by category, in the admin-set order.
- [ ] Search matches name and description. Category tabs filter. "Clear filters" resets both.
- [ ] Unavailable products show "Unavailable". Products without a price show "Price to be confirmed".
- [ ] Opening a product shows its details. Escape and the close button both dismiss it.
- [ ] Changing a product in the admin shows on `/menu` after a refresh.
- [ ] The QR code (generated from the printable poster) opens `/menu` on a phone without signing in.
- [ ] With the API stopped, the menu shows the labelled sample banner instead of breaking.

**Gallery and contact**
- [ ] Gallery photos open in the lightbox. Escape closes it.
- [ ] Contact form rejects empty or invalid fields with messages next to each field.
- [ ] A valid message is stored, and it appears under **Messages** in the admin.
- [ ] Submitting six or more messages from one network within an hour is rate-limited.

**Admin**
- [ ] `/admin` redirects to `/admin/login` when signed out.
- [ ] Wrong password shows an error. Right password lands on the overview.
- [ ] Create, edit, and delete a product. Toggle availability and featured.
- [ ] Upload a product photo. Replace it. Confirm the old file is removed from Cloudinary.
- [ ] Try uploading a PDF or a file over 5 MB. Both are refused with a clear message.
- [ ] Reorder categories with the arrows. Deleting a category with products is blocked with a message.
- [ ] Edit site copy, contact details, and opening hours. Confirm the public site reflects them.
- [ ] An editor (not super admin) does not see **Users** and cannot reach `/admin/users`.
- [ ] A super admin cannot deactivate or demote their own account.
- [ ] Sign out, then press the browser back button: protected pages stay closed.
- [ ] Session expiry: after 8 hours, or after clearing cookies, the next action sends the user to sign-in.

**Security**
- [ ] `GET /api/admin/products` without a session returns 401.
- [ ] Session cookie is `HttpOnly`, `Secure`, and `SameSite=None` in production (check in browser devtools).
- [ ] The eleventh sign-in attempt within 15 minutes is blocked with the rate-limit message.
- [ ] No secret (`JWT_SECRET`, `DATABASE_URL`, Cloudinary secret) appears in the built frontend. Search `client/dist` to confirm.

**Accessibility**
- [ ] The whole site can be used with the keyboard only, and focus is always visible.
- [ ] Dialogs trap focus and return it to the trigger when closed.
- [ ] Images have meaningful alt text. Gallery and product images need descriptions in the admin.
- [ ] Run Lighthouse on `/` and `/menu` on a mobile profile. Record the scores in the release notes. Do not publish a score you have not measured.

## Known limitations
- Photography is currently placeholder artwork until real images are uploaded.
- Story vision, mission, and values are drafts. The owner must approve or replace them.
- Brand facts (address, phone, email, hours, social links) stay "To be confirmed" until entered in the admin.
