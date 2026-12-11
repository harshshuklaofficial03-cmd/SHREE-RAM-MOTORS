# Implementation Status — Shree Ram Motors

**Last Updated:** 2026-12-11  
**Current Stage:** Customer-Facing Bilingual Website Redesign + Admin/Manager RBAC Completed & Verified  
**Git Checkpoint:** Branch `checkpoint-pre-phase-1`, Tag `pre-phase-1-audit` (commit `4b0fb5b`)

---

## Phase Summary

| Phase | Scope | Status |
| --- | --- | --- |
| Phase 0 | Monorepo & Next.js + Mongoose scaffold | Completed (Prior) |
| Phase 1 | Full audit, Git checkpoint, critical bug fixes, baseline verification & docs | Completed |
| **Customer Website Redesign (Public Experience)** | **Prayagraj local consumer UX, `#10243A` / `#EA580C` / `#F5F6F8` / `#1F2937` identity, `Manrope` + `Inter` + `Noto Sans Devanagari` fonts, full EN/HI bilingual translation, 13-part homepage structure, 9-service no-fake-price catalog, streamlined mobile booking without fake confirmation, mobile bottom action bar, secure `/api/track` phone-verified lookup, Local SEO (`robots.txt`, `sitemap.xml`, `AutoRepair` JSON-LD) & 42-check multi-viewport Chrome QA** | **Completed & Verified** |
| **Phase 2 (Admin & Manager Auth & RBAC)** | **HMAC-SHA256 HttpOnly sessions, Admin (`OWNER`) vs Manager (`SUPERVISOR`) RBAC permissions, Edge Middleware + Server Component + API guards, server redaction (`costPricePaise`, `totalSpentPaise`), discount cap & approval workflow, `/dashboard/team`, `/dashboard/settings`, `/dashboard/audit-logs`, `/dashboard/expenses`** | **Completed & Verified** (MongoDB persistence ready when `MONGODB_URI` is provided; demo server store active when empty) |
| Phase 2 Cleanup (Optional) | Remove unused `apps/mobile`, `apps/owner-dashboard`, `apps/supervisor-dashboard` legacy placeholder folders | Pending |
| Phase 3 | Live MongoDB backend persistence for `/contact`, `/track` live lookup & estimate approvals | Pending (`MONGODB_URI` connection) |
| Phase 4–6 | Full MongoDB CRUD migration across dashboard modules, notifications & reminders | Models ready; DB swap pending `MONGODB_URI` |
| Phase 7 | Full MongoDB E2E automation & production deployment launch checklist | Pending |

---

## Customer-Facing Improvements Implemented

1. **Brand System & Bilingual Typography (`apps/web`)**
   - Brand palette updated cleanly across public views: Primary Navy `#10243A`, Accent Orange `#EA580C`, White `#FFFFFF`, Light Grey `#F5F6F8`, Primary Text `#1F2937`, Secondary Text `#64748B`, Border `#E2E8F0`, with `#15803D` reserved exclusively for WhatsApp links and verified success states.
   - Loaded `Manrope`, `Inter`, and `Noto Sans Devanagari` via `next/font/google` in `src/app/layout.tsx`, paired with safe CSS custom-property fallbacks in `tailwind.config.ts` and `globals.css`.
   - Configured WebP image optimization (`formats: ['image/webp']`) in `apps/web/next.config.js`, `fetchPriority="high"` on the hero LCP image, and `loading="lazy"` on below-the-fold images.

2. **Complete Functional English & Hindi (`EN` / `हिन्दी`) Experience**
   - Built `src/lib/i18n/public-translations.ts` and `src/components/public/language-context.tsx` with `srm_lang` cookie + `localStorage` persistence and server initial language hydration in `src/app/(public)/layout.tsx`.
   - Translated navigation, hero headline (`"Expert car care, closer to home."` / `"घर के पास सही और भरोसेमंद कार सर्विस।"` + `"आपकी गाड़ी, हमारी ज़िम्मेदारी।"`), all 9 services, brand list & disclaimer, process steps, FAQs, booking form labels & Indian mobile validation errors, and service tracking stages into natural Uttar Pradesh Hindi.

3. **Navigation, Mobile Experience & Responsive Polish**
   - Compact `PublicHeader` (`src/components/layout/public-header.tsx`) with slim `#10243A` utility bar, verified location/hours, language toggle (`EN` / `हिन्दी`), and clean public links (`Home`, `Services`, `About Us`, `Gallery`, `Contact`, `Track Service`, `Book a Service`) — keeping staff login discreet in the footer legal bar.
   - Fixed mobile bottom action bar (`PublicMobileBar`, `md:hidden`) with **Call**, **WhatsApp** (bilingual pre-filled enquiry), and **Book Service** (`48px+` touch targets) and extra mobile footer clearance so no content or buttons are covered.
   - Compacted mobile spacing, replaced stacked mobile trust/gallery grids with a hairline-divided trust strip and horizontal swipeable gallery row (`360px` homepage vertical height compacted to `7268px`, `0` horizontal overflow), and refined `PublicFooter` tablet responsiveness (`md:grid-cols-2 lg:grid-cols-12`, `min-w-0`, `[overflow-wrap:anywhere]`) to prevent `768px` overflow.

4. **Honest Services, Authentic Photos, Booking & Verified Tracking**
   - **Services (`/services`) & Homepage:** Removed fabricated fixed starting prices; all 9 services explain what is included and offer honest `"Request Estimate / Book"` actions after inspection. Honest non-dealer multi-brand note clarifies support for Maruti Suzuki, Hyundai, Tata Motors, Mahindra, Honda, Toyota, Kia, and Renault.
   - **Gallery (`/gallery`) & Authentic Automotive Photos:** Audited and replaced off-theme luxury/mismatch stock shots with verified passenger-car workshop, engine repair, brake rotor, battery, belt, interior dashboard, and tyre photos clearly labeled as illustrative (`HAS_GENUINE_WORKSHOP_PHOTOS` check), added native `<dialog>` lightbox modal (`Modal`), and set eager `priority` loading on lead cards in `/services` and `/gallery`.
   - **Streamlined Booking (`/book`):** Email removed from required inputs; `inputMode="tel"` / `autoCapitalize="characters"`, 1-tap date quick chips (`Today` / `Tomorrow` / `Day After` and `आज` / `कल` / `परसों`), Friday prior-appointment warning, duplicate submission lock, and strict honest error alert if `/api/bookings` fails (never shows a fake confirmation).
   - **Secure Customer Tracking (`POST /api/track` & `/track`):** Replaced unrestricted client-side vehicle/job lookup with server-side `POST /api/track` verification requiring **both** Booking/Job Card/Vehicle reference **and** last 4 (or full 10) digits of the registered customer mobile number, with plain-language car-number hint on mobile. Strips `supervisorName`, `assignedMechanicName`, `costPricePaise`, and full customer contact info, while supporting customer estimate approval (`estimateStatus === 'sent'`).

5. **Local SEO for Prayagraj & Shantipuram**
   - Unique metadata titles/descriptions/OpenGraph across `/`, `/services`, `/about`, `/gallery`, `/contact`, `/book`, `/track`.
   - Added `src/app/robots.ts` (allowing public pages, disallowing `/dashboard/` and `/api/`) and `src/app/sitemap.ts`.
   - Injected `AutoRepair` JSON-LD structured data in `src/app/(public)/layout.tsx` using verified workshop configuration only.

---

## Verified Check Results (Latest Post-Edit Run)

1. **Automated Unit RBAC Suite (`node --test apps/web/tests/rbac.test.mjs`):**
   - **5 / 5 passed** (permission escalation stripping, confidential route access guard, Node vs Edge token parity + tamper detection, inventory/customer redaction, discount cap policy).
2. **Admin & Manager Live HTTP RBAC Suite (`node apps/web/tests/verify-live-permissions.mjs` against `http://127.0.0.1:3005`):**
   - **Passed (exit 0)** — verified Admin and Manager separation, `401`/`403`/redirects, `costPricePaise` & `totalSpentPaise` redaction, discount approval flow, and immediate session invalidation upon deactivation remain fully intact.
3. **Public Website & Tracking Live HTTP Suite (`node apps/web/tests/verify-public-flows.mjs` against `http://127.0.0.1:3005`):**
   - **Passed (exit 0)** — verified `200` on all public routes + `robots.txt` + `sitemap.xml`, `AutoRepair` JSON-LD presence, zero fabricated prices on `/`, `srm_lang=hi` SSR Hindi output, `/book` validation & live booking -> `/api/track` lookup flow, `400`/`404` enforcement when phone digits are missing/mismatched, zero `supervisorName`/`costPricePaise` exposure in `/api/track`, and verified customer estimate approval flow.
4. **Headless Chrome Multi-Viewport & Visual Audit (`public-browser-audit.mjs`):**
   - **Passed (exit 0)** across **6 viewports (`360x800`, `390x844`, `430x932`, `768x1024`, `1024x768`, `1440x900`) × 7 public routes = 42 checks**: `0` horizontal overflows, `0` broken images, verified `Manrope` + `Inter` + `Noto Sans Devanagari` rendering (non-Times fallback), live `हिन्दी` toggle transition, live `/track` UI lookup (`SRM-JC-2026-089`), and inspected captured PNG screenshots.
5. **TypeScript, ESLint & Production Build:**
   - `npm run typecheck --workspace=@srm/web` (+ `@srm/config`, `@srm/types`, `@srm/validation`) → **Passed (exit 0)**
   - `npm run lint --workspace=@srm/web` → **Passed (`✔ No ESLint warnings or errors`)**
   - `npm run build:web` (`next build`) → **Passed (`51` app routes + `27.9 kB` Edge Middleware)**

---

## Missing Business Details & Remaining Blockers (Owner Action Required)

1. **Verified Contact & Tax Configuration (`apps/web/.env.local`):**
   - `NEXT_PUBLIC_WORKSHOP_PHONE` and `NEXT_PUBLIC_WORKSHOP_WHATSAPP` are not yet populated in `apps/web/.env.local`. Until added, Call and WhatsApp actions gracefully direct customers to `/contact#workshop-desk` and email instead of showing unverified numbers.
   - `NEXT_PUBLIC_WORKSHOP_GSTIN` is not yet configured.
   - Optional `NEXT_PUBLIC_SITE_URL` should be set to the final production domain before search indexing.
2. **Original Workshop Photography (`apps/web/public/images/gallery/`):**
   - Only `README.md` exists currently in `apps/web/public/images/gallery/`. Uploading actual owner photos (exterior facade, service bays, OBD diagnostics) allows switching `isOwnerSupplied` in `src/lib/gallery-data.ts` cleanly.
3. **Production Database (`MONGODB_URI`):**
   - `MONGODB_URI` in `apps/web/.env.local` is currently empty, so runtime bookings, tracking, and dashboard records use the in-memory/server store (`workshop-store.ts`) rather than persistent MongoDB Atlas storage.
4. **Manual Device & Browser Check (Advisory):**
   - Live WhatsApp app launch (`wa.me`) and `tel:` dialer handoff on a physical Android phone should be verified once `NEXT_PUBLIC_WORKSHOP_PHONE` and `NEXT_PUBLIC_WORKSHOP_WHATSAPP` are configured.
