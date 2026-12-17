# AAAM EVENTS — Dynamic Angular Frontend

This is the **new, separate** Angular frontend built for AAAM Events. Your uploaded original frontend and Node backend have **not been changed**.

## Design source
- Original static homepage: `aaam-main/index.html`, `assets/css/home.css`, `assets/js/home.js` from the user-supplied static archive.
- Original Spin & Win aesthetic: mascot, multicolor wheel, floating launch button and popup.
- Original static background video: `public/assets/video/aaam1.mp4`.
- Bright black/white/yellow visual styling with minimal overlays. No blue section overlays.
- Gallery: slide enters → holds 4.3 seconds → travels to next slide; side previews, manual arrows, pause on hover, full-screen image/video lightbox.

## Modules included
- Public: homepage, About/Contact CMS page renderer, Events index, event detail, nested category detail, gallery, packages, Plan Your Event, global navigation/footer, language switch and homepage Spin Wheel.
- Admin: login, dashboard, page builder with bilingual content and section backgrounds, event CRUD, nested category CRUD, service editors, media upload, galleries, packages, testimonials, enquiry/booking/client/follow-up CRUD, admin-user CRUD screen, site settings and spin wheel campaign editor.
- Each new public/Admin component includes desktop and responsive CSS separately.

## Running
1. Install Node.js LTS and run `npm install`.
2. Configure `src/environments/environment.ts` and `.prod.ts` with backend URLs. **Do not put secrets in frontend files.**
3. Run `npm start` or `npm run build`.

## Important integration warning
The uploaded backend **does not yet expose most of these CMS/admin endpoints**. These new screens are API-wired but cannot perform real CRUD until the matching Node.js backend controllers, auth/permissions, database schemas and media endpoints are implemented and tested. Existing legacy endpoints are not assumed to be compatible. This frontend is a substantial implementation foundation, not certified production-ready software.

### Required API contract (successful response `{success:true,data:...}`)
- `GET /api/cms/pages/:pageKey`
- `GET /api/events?featured=true&limit=6`; `GET /api/events/:slug`
- `GET /api/events/:eventId/nodes?parentId=...`; `GET /api/events/:eventId/nodes/:slug`
- `GET /api/media?eventId=...&nodeId=...&featuredHome=true`
- `GET /api/packages`, `GET /api/testimonials`
- `POST /api/enquiries`
- `GET /api/spin/campaign`; `POST /api/spin/attempt` (server-controlled prize, rate limiting and one-spin-use enforcement)
- `POST /api/admin/auth/login` (returns token)
- `GET/POST/PUT/DELETE /api/admin/events[/:id]`
- `GET/POST/PUT/DELETE /api/admin/events/:eventId/categories[/:id]`
- `GET /api/admin/pages/:key` and `PUT /api/admin/pages/:key`
- `GET/POST/PUT/DELETE /api/admin/{media,packages,testimonials,clients,enquiries,bookings,follow-ups,users,settings}[/:id]`
- `GET/PUT /api/admin/spin/campaign`
- `POST /api/admin/uploads` with multipart file → `{success:true,data:{url}}`
- `GET /api/admin/dashboard/metrics`

### Backend must enforce
- Super-admin-only user CRUD and password hashing; never return hashes or passwords.
- Validated multilingual fields, unique and safe slugs, cycle-free category hierarchy, scope isolation.
- Session expiry, RBAC, audit logs and CSRF/security considerations.
- Secure upload type/size checks, virus scanning as applicable, R2 signed uploads, video thumbnails.
- Enquiry anti-spam, PII protection, data retention and consent.
- Atomically authoritative prize selection, limits, claim references, abuse prevention and legal promotional terms.
- Published-only public content, proper pagination, sanitization and SEO.

## Media
Static archive video, logo and mascot were copied from the user's own upload. Referenced CSS/JS are preserved under `public/assets` for comparison; outdated static JavaScript is **not executed** in Angular.

## Testing notes
Source-code and structural checks have been performed, but a clean Angular compilation was unavailable because npm registry access failed in this environment. Run `npm install` and `npm run build` with network access and resolve any compiler diagnostics before deployment. No claim of 100% production readiness is made.
