# Implementation Plan — Shree Ram Motors Platform

**Target:** Commercial, client-ready, website-only automotive workshop platform for **Shree Ram Motors (Shantipuram, Phaphamau, Prayagraj)** powered by **Next.js + MongoDB (Mongoose)**.  
**Core Constraints:**
- Strictly **website-only** (`apps/web`). No Android, iOS, React Native, or separate mobile apps.
- **MongoDB** is the sole primary database (no Supabase or PostgreSQL).
- **No separate mechanic login** — mechanics are managed internally as staff records/assignments by the Supervisor.
- Preserve working features; execute in incremental, verified phases with documentation updated at every phase.

---

## Phase 1: Audit, Checkpoint & Critical Baseline Stabilization (Current)
- [x] Inspect complete repository, dependencies, routes, APIs, DB models, and auth.
- [x] Create safe Git checkpoint (`checkpoint-pre-phase-1` / `pre-phase-1-audit`).
- [x] Fix critical baseline bugs (Prayagraj address in `.env.local`, sticky header CSS, WhatsApp fallback & `isDemoMode` flag, API phone normalization, ObjectId validation, regex injection escaping, booking error handling).
- [x] Produce `PROJECT_AUDIT.md`, `IMPLEMENTATION_PLAN.md`, and `IMPLEMENTATION_STATUS.md`.
- [x] Verify lint, typecheck, production build, and live runtime routes.

## Phase 2: Architecture Alignment, Auth Hardening & MongoDB Foundation
**Goal:** Align types/validation/database, clean up out-of-scope scaffolds, and enforce real server-side authentication and RBAC.
1. **Website-Only Monorepo Cleanup:**
   - Update `README.md` and `docs/conventions.md` to reflect the strictly website-only Next.js + MongoDB architecture (remove SQL/Supabase/Expo references).
   - Remove or archive unused placeholder workspaces (`apps/mobile`, `apps/owner-dashboard`, `apps/supervisor-dashboard`) or exclude them from active scripts so `npm run build/lint/typecheck` target `@srm/web` and shared packages cleanly.
2. **Schema, Types & Validation Alignment:**
   - Reconcile `@srm/types` (`packages/types/src/models.ts`, `enums.ts`) and `@srm/validation` (`packages/validation/src/schemas/*`) with MongoDB `ObjectId` strings, camelCase/DTO mappings, and uppercase/consistent enums (`FuelType`, `BookingStatus`, `JobCardStatus`).
   - Synchronize workshop hours (`10:00 AM – 06:30 PM`, Mon–Thu & Sat–Sun, Friday closed/by appointment) in `@srm/config` (`TIME_SLOTS`, `BUSINESS_HOURS`).
   - Add Mongoose models for missing domains: `MechanicRecord` (internal non-login technician roster managed by Supervisor), `ServiceCatalogItem`, `ContactInquiry`, `NotificationLog`, `ServiceReminder`.
3. **Real Authentication & RBAC Enforcement:**
   - Connect `/dashboard/login` to `POST /api/auth/login` and sidebar sign-out to `POST /api/auth/logout`.
   - Protect all `/dashboard/*` routes server-side (via server layout/guard + session verification) and remove the client-side `RoleContext` `localStorage` role switcher in production mode.
   - Enforce `OWNER`-only restrictions on sensitive financial configuration/P&L deletion/admin user management, while giving `SUPERVISOR` full operational access (bookings, customers, vehicles, job cards, estimates, inventory, counter billing).
   - Update `scripts/db-tool.js` with full idempotent demo/workshop seed data (customers, vehicles, inventory, job cards, invoices, expenses) for local MongoDB setup.

## Phase 3: Public Website Redesign & Customer Self-Service Portal
**Goal:** Elevate the public website to a bespoke agency-crafted experience and add online tracking & estimate approvals.
1. **Premium Public UI & Copy Cleanup:**
   - Remove all developer/placeholder text (`[Owner Phone Needed...]`, `[Configurable GSTIN...]`, `"Owner confirmation pending"`, Justdial copyright notice banner, `/apps/web/public/images/gallery/` instructions) and move staff portal link to a subtle utility link.
   - Refine typography, spacing, visual hierarchy, and bespoke Prayagraj workshop storytelling across `/`, `/services`, `/about`, `/gallery`, and `/contact`.
   - Integrate genuine local workshop imagery or clean curated photography stored in `/public/images/`.
   - Wire `/contact` form to `POST /api/inquiries` with MongoDB persistence and confirmation reference.
2. **Online Booking Upgrade (`/book`):**
   - Respect Friday closed/by-appointment rules and live slot capacity checks from `/api/bookings/availability`.
   - Validate with `@srm/validation` and return clear booking confirmation with tracking link & printable/WhatsApp summary.
3. **Customer Vehicle Service Tracking & Estimate Approval (`/track`):**
   - Build `/track` (plus `/track/[code]`) allowing customers to track service status securely via `bookingCode` or `registrationNumber` + last 4 digits of phone (or OTP/token link).
   - Show live stage timeline (`Booked` → `Intake & Inspection` → `Estimate Ready` → `In Progress` → `Quality Check` → `Ready for Delivery` → `Delivered`).
   - Allow customers to **review itemized repair estimates and approve/reject** additional repair items online (`POST /api/estimates/[id]/respond`).

## Phase 4: Core Workshop Operations (Bookings, Customers, Vehicles, Job Cards, Mechanics)
**Goal:** Replace all static `mock-data.ts` state in operations modules with full MongoDB-backed CRUD.
1. **Bookings Management (`/dashboard/bookings`):**
   - Full CRUD + status transitions (`pending`, `confirmed`, `in_progress`, `completed`, `cancelled`), `?id=` deep-linking, and one-click **"Convert to Digital Job Card"**.
2. **Customer & Vehicle Registry (`/dashboard/customers`, `/dashboard/vehicles`):**
   - Full MongoDB CRUD, search, duplicate checks, and linked vehicle/service history drawer.
3. **Internal Mechanic Roster & Bay Management (`/dashboard/mechanics` or tab within Operations):**
   - Supervisor-managed internal technician profiles (name, specialization, phone, active bay, availability) — **strictly no login accounts**.
4. **Digital Job Cards (`/dashboard/job-cards`):**
   - Complete API (`/api/job-cards`, `/api/job-cards/[id]`) supporting intake odometer, bay assignment, internal mechanic assignment, diagnosis notes, checklist items, parts selection from live inventory, labor charges, and stage progression.

## Phase 5: Estimates, Inventory, Billing & Payments
**Goal:** Automate parts stock, repair approvals, GST invoicing, and payment reconciliation.
1. **Repair Estimates & Customer Approvals (`/dashboard/estimates` or integrated in Job Cards/Invoices):**
   - Generate itemized estimate from a Job Card, generate shareable customer approval link (`/track?...`), and record approval/rejection timestamps.
2. **Inventory & Spare Parts (`/dashboard/inventory`):**
   - Full API (`/api/inventory`, `/api/inventory/[id]`) with stock adjustment logs, supplier tracking, reorder alerts, and **atomic stock deduction** when parts are issued to a Job Card.
3. **GST Billing & Payments (`/dashboard/invoices`, `/dashboard/payments`):**
   - Generate GST invoices (CGST 9% + SGST 9% = 18%) directly from completed Job Cards (`POST /api/invoices`), with clean `@media print` Tax Invoice layout.
   - Record partial/full payments (`POST /api/payments`) via Cash, UPI, Card, or Bank Transfer, automatically updating invoice `paidAmountPaise` and `status` (`issued` → `partial`/`paid`).

## Phase 6: Expenses, Financial Reports, Notifications & Reminders
**Goal:** Deliver real business intelligence and workshop communication automation.
1. **Expenses & Business Reports (`/dashboard/expenses`, `/dashboard/reports`):**
   - Full expense CRUD (`/api/expenses`) with category aggregation.
   - Live MongoDB aggregation queries in `/api/reports` for P&L, revenue vs expenses, parts profit margin, service category mix, turnaround times, and real **CSV file download** + printable PDF summary.
2. **Workshop Notifications & Service Reminders (`/dashboard/notifications`):**
   - Automated in-app workshop alert center (new bookings, low stock warnings, customer estimate approvals, overdue invoices).
   - Customer notification templates & dispatch log (WhatsApp click-to-send / SMS / Email webhook-ready) for booking confirmation, vehicle ready for pickup, and **periodic service reminders** (e.g., 6 months / 10,000 km due).

## Phase 7: Automated Testing, Performance & Production Readiness
**Goal:** Guarantee reliability, security, and deployment readiness.
1. Add Vitest unit/integration tests for validation, auth tokens/passwords, GST & totals math, stock deduction, and API handlers.
2. Add Playwright E2E smoke tests covering public booking, customer tracking, staff login, job card lifecycle, and invoice payment.
3. Security hardening (HTTP security headers, rate limiting, production env validation, audit logging) and Lighthouse/CWV optimization.
