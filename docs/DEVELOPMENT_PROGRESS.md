# Recovery checkpoint, 14 December 2026

## Transferred workspace

Recovered at Git commit `97011df`. Before recovery edits, Git showed 10 tracked files changed (+257/-34) and 14 untracked App Router files. The count matches the previous report of 24 paths. Git's tracked diff excludes new files. The reported +505/-40 and task counter of 4/6 could not be independently established.

Tracked changes on arrival covered the login API, /login, login form, role context, dashboard shell and sidebar, permissions, session, middleware and RBAC test. New routes were admin and supervisor (layout, home, login, section redirect for each), owner and manager (home and login aliases for each), and dashboard/admin and dashboard/supervisor aliases. Keep the untracked route files with the tracked changes when committing. Existing project documentation records earlier Atlas workflows, reliability improvements and backup drills.

## Application scope

The customer site, public booking and tracking handlers, staff dashboards, and CRUD or reporting code for customers, vehicles, job cards, inventory, invoices, payments, expenses, settings and audits exist in apps/web. Booking feeds and live account checks are implemented. Full workflow acceptance remains open. The separate app workspace manifests are historical scaffolding. Use the website-only requirements.

The master requirements capture later phases including pickup and service history, inspections and approval revisions, purchase and stock movement, POS, print and PDF, attendance and payroll, integrated financial ledgers, reminders and delivery history. These features require separate acceptance against their requirements. Equipment management is on hold.

## Portal routing phase

The committed route tree lacked dedicated /admin and /supervisor pages and login routes. This explains 404s when serving that revision. The interrupted run has no preserved request trace proving which revision served the original requests. The transferred untracked pages supply those handlers. Preview restrictions intentionally return 403.

Moved sign-in redirection from token-only middleware into a shared server component using the live user check. This lets an inactive or missing user reach the sign-in form even with a previously valid cookie. Restricted post-login return destinations to same-origin staff routes and reused the existing role policy.

Changed source files in this phase, relative to apps/web/src:

- middleware.ts
- app/admin/login/page.tsx, app/supervisor/login/page.tsx, app/dashboard/login/page.tsx
- components/dashboard/login-form.tsx, components/dashboard/staff-login-page.tsx

Added apps/web/tests/verify-portals.mjs and the five project memory files (AGENTS.md and docs/{MASTER_REQUIREMENTS,DEVELOPMENT_PROGRESS,DATABASE_ARCHITECTURE,TESTING_CHECKLIST}.md). No schema, index or seed migration. No successful database write during recovery.

## Verification

| Check | Result on this checkout |
| --- | --- |
| Production Next.js build | Passed on retry. The initial build failed during compilation and its cause was not captured. |
| RBAC, token interoperability, redaction and discounts | 5 tests passed |
| Customer homepage and /book | 200 on the loopback dev server |
| /admin/login and /supervisor/login | Both returned 200 and rendered password fields |
| Signed-out /admin and /supervisor | 307 to the matching login with next parameter |
| /owner/login and /manager/login | 307 to canonical login paths |
| Signed-out dashboard bookings API | 401 |
| Synthetic Cloudflare header on Admin login and dashboard bookings API | Both returned 403 |
| Atlas ping and /api/health | Direct connection failed; local health returned 503. Atlas server selection diagnostics mention the IP access list. |
| Role-specific login probes | Both returned 503. Successful sign-in, authenticated content and UI rendering remain unverified. |
| Synthetic booking persistence and dashboard visibility | Blocked at database health. No test booking was confirmed. |

## Resume here

1. Rotate the Atlas database password exposed by a local diagnostic error during this recovery. Update private local configuration and any dependent clients. Check Atlas cluster availability and network access for the development machine. Keep the existing test database selection.
2. Restart the loopback dev server after updating credentials. Verify /api/health returns 200 and connected true. Local address is http://127.0.0.1:3000.
3. Follow TESTING_CHECKLIST.md to provision or reuse two distinct synthetic staff accounts and run verify-portals.mjs. Verify session revocation and inspect the booking row in both browser sessions. Record the results here.
4. After the portal and booking checks pass, proceed with the customer intake phase, starting with pickup or drop-off selection, pickup assignment and returning-customer lookup. Keep production deployment and GST invoice issuance gated by the approved requirements.

## Atlas and portal verification follow-up, 14 December 2026

This run resolves the earlier connectivity and booking verification blockers. The three configured hosts resolved from the development machine but initially rejected TLS. The Atlas console showed that the current IP had been added and the cluster was applying changes. Once the change propagated, TLS succeeded on all three hosts, an independent authenticated MongoDB ping passed and the application's /api/health returned 200 with connected true and demoMode false. The existing test database configuration worked.

Two isolated Chrome sessions submitted the Admin and Supervisor login forms. Both returned HTTP 200. The live identity endpoint reported OWNER and SUPERVISOR respectively. Both sessions reached their dashboards and loaded the overview API successfully. The expenses API returned 200 for the Admin and 403 for the Supervisor.

The public booking endpoint received a synthetic customer submission. The client lost the response, so its HTTP success status could not be recorded. A separate MongoDB connection found the newly written synthetic booking by its unique test marker. Its code was SRM-BK-837518. Each browser opened its portal's Bookings section, searched that code and displayed the same code and customer name together in a table row. The verification retained this booking and disabled every temporary staff account created during the checks.

Only this progress document changed in this follow-up. No application or schema change was needed. Credential rotation from the earlier diagnostic exposure remains outstanding unless completed independently. The next development phase is customer intake.

## Customer intake phase, 14 December 2026

Customers can select self drop-off or home pickup in the English or Hindi booking form. Pickup requires an address and appears in the booking confirmation. Staff can set the same arrival details at the desk. Older bookings display as self drop-off. Pickup assignments use active members of the existing internal workshop roster. Staff with booking and assignment permissions can assign, reassign or clear personnel while a home pickup is pending or confirmed. Assignment changes are audited.

Staff intake now supports exact phone lookup, including the Indian country prefix. Staff can choose one of the customer's saved vehicles or enter a new one. The lookup returns only contact and vehicle information needed to fill the form.

| Live check on the Atlas test database | Result |
| --- | --- |
| Public browser form | Created home pickup SRM-BK-149862 with HTTP 201. A separate MongoDB read confirmed the requested mode and pickup address. |
| Assignment | Supervisor selected a synthetic pickup person. Admin opened the same booking and saw the saved selection. The name was stored in MongoDB and the audit entry was present. |
| Returning intake | Lookup by country-prefixed phone found the customer. Selecting their vehicle filled the correct name, phone, registration and model in the staff form. |
| Return visit | The staff form created self drop-off SRM-WI-858314 with HTTP 201. Both bookings reference the same MongoDB customer and vehicle IDs. |
| Server rejection checks | Blank pickup address and unknown personnel returned 400, drop-off assignment returned 409, and anonymous customer lookup returned 401. |
| Static checks | Web TypeScript check and ESLint on all changed TypeScript files passed. All five existing RBAC tests passed. |

The first synthetic booking reached an old Mongoose model cached in the running development process. It omitted the new fields. Restarting the development server loaded the updated schema. Superseded test booking SRM-BK-803748 was cancelled. The two successful bookings remain in the test database. Temporary login accounts and the synthetic personnel entry were deactivated.

Changed files under apps/web/src include lib/intake.ts, lib/db/models/booking.model.ts, lib/domain-types.ts, lib/services/workshop-data.ts, app/api/bookings/route.ts, app/api/dashboard/bookings/route.ts, app/api/dashboard/bookings/returning-customer/route.ts, components/arrival-fields.tsx, components/public/book-client.tsx, components/dashboard/returning-customer-lookup.tsx and components/dashboard/views/bookings-client.tsx. Updated this document, DATABASE_ARCHITECTURE.md and TESTING_CHECKLIST.md.

Next phase: record pickup progress from assignment through vehicle collection and workshop arrival, with times and staff attribution. The current implementation records the assignment. The earlier Atlas credential rotation still requires independent confirmation.

## Job card parts planning

The job card View dialog searches inventory by barcode, SKU and product name. It displays available and on-hand quantities, rack, selling price and the configured GST rate. Stock reservations live on the job card and a reserved quantity counter lives on each inventory item. MongoDB transactions keep both records consistent when reserving, releasing or issuing. Labour is priced from hours and rate. Customer-supplied lines carry zero price and leave workshop stock untouched. Older inventory records start with zero reserved quantity and can be searched by their existing SKU and name.

Chrome and independent Atlas reads verified synthetic card SRM-JC-2026-093. Two reserved units left five on hand and three available. Issue reduced on-hand stock to three and cleared the reservation. An oversized reservation and duplicate issue returned 409. All three search methods, the labour line and the customer-supplied line passed. Web TypeScript and targeted ESLint passed.

## Repair estimates and approval

Repair estimates snapshot issued and reserved parts, labour and customer-supplied lines at publication. The workshop discount policy applies before configured GST. Staff can publish each revision, share its expiring approval link through WhatsApp, or record an in-person decision with a note. The raw link token is issued at publication and only its digest is stored. Plan changes invalidate the current approval and link. The tracker displays the saved quote and directs customers with a pending estimate to the approval link.

Job card and inventory issue actions both require a reservation covered by the current approved revision. Issuing the reserved quantity, clearing its hold and recording the job card item occur in one MongoDB transaction.

Chrome and Atlas verified synthetic card SRM-JC-2026-094. The test checked discount and GST, WhatsApp link generation, browser approval of the first revision, revoked link access after a plan change, in-person rejection and approval of subsequent revisions, and stock falling from five to three only after approval. Duplicate issue and both unapproved issue paths were rejected. TypeScript and targeted lint passed. External WhatsApp delivery was outside this local test.

## Invoicing and customer balances

Generate a bill from a job card with an approved estimate and a completed quality check. The invoice snapshots actual issued parts, labour, the approved discount and the configured GST. The same job card can have only one invoice, including a draft. Creating or issuing a bill does not change inventory. GST-enabled invoices stay in draft when the workshop GSTIN is missing or fails format and checksum validation. A draft cannot collect payment. An issued invoice supports monochrome A4 print and PDF download, and a time-limited customer link for WhatsApp. Payment and invoice balance updates use a single MongoDB transaction. Customer udhaar is the unpaid balance across issued or overdue invoices.

The Atlas test used SRM-JC-2026-095 and INV-2026-091. Billing before quality check and duplicate generation both returned 409. With no GSTIN, the invoice stayed in draft, and both issue and payment were refused. The same draft was issued after a temporary synthetic GSTIN was configured in the test database. The previous configuration was restored. Chrome opened the A4 view, downloaded a PDF and opened the customer invoice via the WhatsApp link. A tampered link returned 404. A partial payment left ₹1,491.82 in customer udhaar. The final payment cleared it. The database contained one invoice and two payment entries, and stock stayed at three throughout billing and payment. TypeScript passed.

## Inventory and supplier purchases

Inventory can be searched by barcode, SKU or product name. Staff can type or scan into the search field with a keyboard-emulating USB or Bluetooth scanner, or use the camera control on supported browsers. New SKUs start at zero. The stock history page records job card issues, purchase receipts and returns from this phase onward.

The Admin-only supplier purchase page records item quantities, purchase rates and GST with an optional original PDF, JPEG, PNG or WebP up to 5 MB. MongoDB stores the source attachment with the supplier invoice. Confirming receipt adds stock and records history in one transaction. Payments reduce outstanding balances. Purchase returns reduce unreserved stock and produce a credit calculated from the original purchase rate and GST. Existing inventory reservations are protected from returns. Supplier credits and outstanding balances are shown separately.

Synthetic invoice TEST-PUR-F4E5B331 was saved with two products and a PDF. The PDF downloaded byte for byte. The first product had zero stock before receipt, five after confirmed receipt, and three after returning two. The ₹842.50 invoice had a ₹200 payment and a ₹295 return credit, leaving ₹347.50 outstanding. Duplicate receipt, payment and return requests and an excessive return were rejected. Chrome showed the purchase, payment, return and stock history. Simulated keyboard-scanner input found the exact product. TypeScript and targeted ESLint passed. Physical scanners and the camera were not exercised.

## Counter sales

Counter checkout uses the existing inventory, customer, invoice and payment collections without a job card. It validates prices, discounts, GST and unreserved stock on the server. An Admin must explicitly authorize any unpaid balance, which must be linked to a customer. Sale and return request IDs prevent duplicate postings. Stock, invoice and any payment or refund are written in a single MongoDB transaction. Returns preserve the original invoice and reduce its net balance, with tax and discount apportioned to the returned units. The return form records a cash or UPI refund already made and restores stock only if staff mark the goods resellable.

Synthetic invoice INV-2026-092 verified the GSTIN gate, reserved-stock validation, unauthorized-credit rejection, ₹100 UPI and ₹150 cash payments, a return and refund, and a zero final balance. The tested sale posted through the POS API and the return through Chrome. Stock went from five to three on sale and to four after the return. Replaying both requests left one invoice, two receipts, one refund and two stock movements. Chrome verified barcode search, adding items to the cart and full tender calculation. It also opened the invoice and A4 print document, downloaded the PDF and resolved the WhatsApp customer link. Test GSTIN settings were restored. TypeScript, targeted lint and all five RBAC tests passed.


## Build isolation, IPv4 DNS, and auth diagnostics

`apps/web/next.config.js` separates `distDir` between `.next-dev` (development) and `.next` (production). Verified `/` and all 11 `/_next/static/*` CSS/JS assets return `200` before and after `npm --prefix apps/web run build` (`72/72` pages). Added `dns.setDefaultResultOrder('ipv4first')` in `apps/web/src/lib/db/mongodb.ts` and `scripts/db-tool.js`; `/api/health` returned `healthy` (`readyState: 1`) and `node scripts/db-tool.js list-users` pinged MongoDB Atlas successfully. Added `reset-password` with masked terminal input and confirmation prompt to `scripts/db-tool.js`.

## POS counter billing quick actions

Added direct **View / Print / PDF** and **Share on WhatsApp** actions on the completed counter sale confirmation card in `apps/web/src/components/dashboard/views/counter-sale-client.tsx`. TypeScript (`npx tsc --noEmit -p apps/web/tsconfig.json`) passed.

## Daily attendance, payroll, and financial ledgers

Added the following modules (all type-checked with `npx tsc --noEmit -p apps/web/tsconfig.json` passing with exit code `0`):
- **Daily Attendance (`/dashboard/attendance`, `/api/dashboard/attendance`):** `AttendanceModel`, IST 10:00 AM cutoff (`PRESENT` after 10:00 AM IST becomes `HALF_DAY`), one-tap marking and `Mark All Present`, submitted locking, Admin-only edits/backdates with required reason and audit log (`ATTENDANCE_CORRECTION`), missing attendance kept separate from `ABSENT`, date-wise lookup, and monthly summary. Fixed `MechanicModel` filter to `isActive: true`.
- **Employee Payroll (`/dashboard/payroll`, `/api/dashboard/payroll`, Admin-only):** `SalaryProfileModel`, `SalaryAdvanceModel`, `PayrollRunModel`; supports `MONTHLY`/`DAILY_WAGE`, effective-dated revisions, overtime, bonuses/incentives/arrears, configurable absent/half-day deductions, advance ledger and one-time recovery on approval/lock, carry-forward balances, partial/full payments recording `ExpenseModel` (`category: 'salaries'`) only on disbursement (no double-counting), and monochrome A4 payslip View/Print/PDF.
- **Financial Ledgers & Daily Closing (`/dashboard/finance`, `/api/dashboard/finance`, Admin-only):** `DailyClosingModel`; aggregates digital cashbook (`PaymentModel`, `ExpenseModel` excluding `supplier_payment`, `SalaryAdvanceModel` `ISSUE` only, `SupplierPurchaseModel.payments`), daily closing with counted-cash variance, customer udhaar (`totalAmountPaise > paidAmountPaise`), supplier dues, monthly P&L, GST sales/purchase registers, and Excel-compatible UTF-8 BOM CSV exports (`cashbook`, `pnl`, `gst_sales`, `gst_purchase`, `udhaar`, `supplier_dues`).

Next steps: start the dev server outside the sandbox and run end-to-end authenticated browser verification for Attendance (10:00 AM cutoff + Supervisor lock), Payroll (one cycle + payslip), and Finance (daily cashbook closing + CSV exports).

## Branding, customer tracking history, and notification outbox

- **Centralized Branding:** Added `apps/web/src/lib/brand.ts` (`SRM_BRAND` with `+91 9452142157` / `+91 9838346562` `tel:` + `wa.me`), `apps/web/src/components/brand/srm-brand.tsx` (`SrmLogoHorizontal`, `SrmShieldWatermark`), updated defaults in `BusinessSettingsModel` (keeping `gstin` configurable), and applied monochrome logo + 6% shield watermark to `payroll-client.tsx` (payslip), `invoice-document.tsx`, and `repair-estimate-summary.tsx`.
- **Customer Tracking History & Reminders (`/api/track`, `track-client.tsx`):** Added `getServiceIntervalConfig` (configurable by service category/vehicle type) and `getVehicleServiceHistoryAndReminder` strictly filtered by `registrationNumber` + `phonesMatch`. Displayed `Next Service` (`dueDate` + `dueOdometerKm`) on `/track`. Verified unauthorized `POST /api/track` returns `404 RECORD_NOT_FOUND`.
- **WhatsApp & SMS Notification Outbox (`/dashboard/notifications`, `/api/dashboard/notifications`):** Added `NotificationModel` and `notifications.ts` covering `BOOKING_CONFIRMATION`, `PICKUP_UPDATE`, `VEHICLE_RECEIVED`, `REPAIR_APPROVAL`, `VEHICLE_STATUS`, `INVOICE_READY`, and `SERVICE_REMINDER`. Supports configurable official APIs (`WHATSAPP_API_URL`/`TOKEN`, `SMS_API_URL`/`TOKEN`), consent blocking (`CONSENT_BLOCKED`), retries (max 3), delivery logs, free manual WhatsApp `wa.me` fallback, clickable record links, and unread counts. Never marks unsent messages as `DELIVERED`. Verified unauthenticated `GET /api/dashboard/notifications` returns `401` and `npx tsc --noEmit -p apps/web/tsconfig.json` passed (`0`).

## Attendance & payroll E2E verification (Atlas `test` DB)

Executed `node --dns-result-order=ipv4first ...test-attendance-payroll.cjs` against MongoDB Atlas (`2099-01` synthetic dataset, automatically cleaned up):
- `PASS`: IST 10:00 AM cutoff (`10:00` → `PRESENT`, `10:01` → `HALF_DAY`).
- `PASS`: Attendance persisted, locked (`locked: true`), and Admin correction history (`HALF_DAY` → `PRESENT` with reason) verified.
- `PASS`: Payroll calculation (`₹15,000` base + `₹200` OT − `₹2,000` advance recovery = `₹13,200` net), partial payment (`₹5,000`), carry-forward (`₹8,200`), and `expenses` ledger entry (`₹5,000`, `category: 'salaries'`) verified.
- `CLEANUP`: All synthetic `2099-01` records removed.

## Financial ledger reconciliation E2E verification (Atlas `test` DB)

Executed `node --dns-result-order=ipv4first ...test-finance-ledger.cjs` against MongoDB Atlas (`2099-02-15` synthetic dataset, automatically cleaned up):
- `PASS`: Customer udhaar (`₹1,180` invoice − `₹600` cash payment = `₹580` due) & Supplier due (`₹500` purchase − `₹150` UPI payment − `₹100` return credit = `₹250` due).
- `PASS`: No double-counting (`supplier_payment` expense & payroll advance `RECOVERY` excluded).
- `PASS`: Cashbook (`in ₹600`, `out ₹400`, `bank/UPI out ₹350`) & Daily Closing (`opening ₹1,000`, `expected ₹1,200`, `counted ₹1,180`, `variance -₹20`).
- `PASS`: Monthly P&L (`rev ex-GST ₹1,000` − `opEx ₹500` − `net purchases ₹400` = `net ₹100`).
- `CLEANUP`: All synthetic `2099-02` records removed.

## UI review fixes

- **Booking Arrival Time (`/book`):** Updated `TIME_SLOTS` in `packages/config/src/constants.ts` and `book-client.tsx` to start at `10:00 - 11:00` through `17:00 - 18:00` (matching `10:00 AM – 06:30 PM` workshop hours).
- **Staff Login Branding (`/admin/login`, `/supervisor/login`):** Added `SrmLogoHorizontal` to `apps/web/src/components/dashboard/login-form.tsx`.
- **Contact Page (`/contact`):** Replaced pending phone placeholder in `apps/web/src/components/public/contact-client.tsx` with `SRM_BRAND` primary (`+91 9452142157`) and secondary (`+91 9838346562`) `tel:` and `wa.me` links.
- **TypeScript Check:** `npx tsc --noEmit -p apps/web/tsconfig.json` passed (`0`).

## Customer website & booking verification

- Rebuilt `@srm/config` (`npm --prefix packages/config run build`) so `dist/constants.js` matched updated `TIME_SLOTS` (`10:00 - 11:00` through `17:00 - 18:00`, removing `09:00 - 10:00`).
- **Live HTTP verification (`http://localhost:3005`):**
  - `PASS`: `/`, `/services`, `/about`, `/gallery`, `/contact`, `/book`, `/track` all returned `200`.
  - `PASS`: `/contact` includes both `9452142157` and `9838346562` with `tel:` and `wa.me` links.
  - `PASS`: `/book` no longer contains `09:00 - 10:00` and includes `10:00 - 11:00` (`BOOK_NO_9AM_SLOT: true`, `HAS_10AM_SLOT: true`).
  - `PASS`: `POST /api/bookings` invalid input rejected with `400`.
  - `PASS`: `POST /api/track` wrong phone (`SRM-BK-837518`, `0000`) rejected with `404`.

## Phase 25.1 remaining tests (Atlas `test` DB, synthetic cleaned up)

- **Bug Found & Fixed:** `POST /api/bookings` previously accepted Friday bookings (`2026-12-18` returned `201`). Added server-side IST Friday check in `apps/web/src/app/api/bookings/route.ts` returning `400 WORKSHOP_CLOSED_FRIDAY`.
- **Actual Test Results:**
  - `PASS`: Friday booking rejection (`2026-12-18` → `400 WORKSHOP_CLOSED_FRIDAY`).
  - `PASS`: Valid self drop-off booking (`2026-12-19` → `201`, `SRM-BK-360127`).
  - `PASS`: Duplicate booking prevention (re-submit → `409 DUPLICATE_BOOKING`).
  - `PASS`: Valid home pickup booking (`2026-12-20` → `201`, `SRM-BK-686518`).
  - `PASS`: Valid vehicle tracking (`POST /api/track` → `200`, `hasServiceHistory: true`, `hasNextServiceDueKey: true`).
  - `CLEANUP`: Deleted all 3 synthetic test bookings (`UP70ZZ9900`, `UP70ZZ9901`, `UP70ZZ9902`).

## Workshop, inventory & purchase E2E verification (Atlas `test` DB)

Executed `node --dns-result-order=ipv4first ...test-workshop-e2e.cjs` (`2099-04` synthetic dataset, automatically cleaned up):
- `PASS`: Barcode search located exact SKU (`BAR-SYNTH-WS-209904`).
- `PASS`: Stock reservation (`2` reserved, `8` available) and insufficient stock guard (`9` rejected).
- `PASS`: Purchase receipt (`+10`), job card issue (`-2`), and purchase return (`-2`) yielded final stock `6`, reserved `0`.
- `PASS`: Supplier due (`₹1,000` − `₹400` payment − `₹200` return credit = `₹400`).
- `PASS`: Job card lifecycle (`diagnosis` → `quality_check` → `delivered`) verified.
- `CLEANUP`: All synthetic `2099-04` records removed.

## GST billing modes & accounting E2E verification (Atlas `test` DB)

Executed `node --dns-result-order=ipv4first ...test-billing-accounting-e2e.cjs` (`2099-05` synthetic dataset, automatically cleaned up):
- `PASS`: GST Exempt rejects empty reason and accepts valid legal exemption reason.
- `PASS`: GST Inclusive (`REGULAR`, `CGST ₹90 + SGST ₹90 = ₹180`, total `₹1,180`), Insurance Exclusive (`INSURANCE`, inter-state `IGST ₹180`, total `₹1,180`), and Exempt (`₹0` GST + reason, total `₹1,000`) persisted.
- `PASS`: Partial payment (`₹500`) + return credit (`₹236`) → customer balance due `₹444`.
- `PASS`: COGS (`₹200`), gross profit (`₹800`), salary expense (`₹300`), net profit (`₹500`), closing cash (`₹1,200`) verified.
- `CLEANUP`: All synthetic `2099-05` records removed.

## Daily-wage payroll, missing attendance & duplicate payment verification (Atlas `test` DB)

Executed `node --dns-result-order=ipv4first ...test-daily-wage-payroll.cjs` (`2099-06` synthetic dataset, automatically cleaned up):
- `PASS`: Missing attendance (`27`) kept separate from Absent (`1`).
- `PASS`: Daily-wage calculation (`1 Present + 1 Half Day × ₹500 = ₹750`), partial pay `₹500`, remaining `₹250`.
- `PASS`: Duplicate/over-payment guard rejected `₹500` when `₹250` remaining.
- `PASS`: `GET /api/dashboard/payroll` unauthenticated returned `401`.
- `CLEANUP`: All synthetic `2099-06` records removed.

## Production DB & backup verification status

- `PASS`: Confirmed [verify-prod-readonly.js](scripts/verify-prod-readonly.js), [backup-prod-db.js](scripts/backup-prod-db.js), [restore-prod-db.js](scripts/restore-prod-db.js), and [PRODUCTION_DB_SETUP.md](docs/PRODUCTION_DB_SETUP.md) are present.
- `PASS`: Confirmed `1` backup file exists in `scratch/backups/` (gitignored).
- `PASS`: Confirmed AES-256-GCM encryption round-trip and wrong-passphrase tamper rejection.
- `PENDING` (private credentials required): Live read-only check of `shree_ram_motors` collections, indexes, permanent accounts (`shreerammotors.admin@gmail.com`, `shreerammotors.supervisor@gmail.com`), and `0` synthetic accounts requires `PROD_MONGODB_URI` in the user's private shell.

## Next.js 16.5.2 security upgrade & audit

- **Local Rollback Checkpoint:** Committed `chore(checkpoint): pre-Next.js-upgrade baseline` before upgrading dependencies (no `.env.local` or `scratch/backups/` files staged).
- **Upgrades Applied:**
  - Patched `mongodb`/`mongoose` critical advisories via `npm audit fix`.
  - Upgraded `@srm/web` to `next@16.5.2`, `eslint-config-next@16.5.2`, and `eslint@^9` (keeping React 18 compatible).
  - Updated `cookies()` to `await cookies()` in `apps/web/src/app/(public)/layout.tsx` and `apps/web/src/lib/auth/session.ts`.
- **Actual Verification Results:**
  - `npm audit --omit=dev --audit-level=high`: **0 critical** vulnerabilities (`next`, `mongodb`, `mongoose`, and `postcss` advisories cleared). Only `zod <4.6.6` (major breaking bump to `zod@4`) remains.
  - `npx tsc --noEmit -p apps/web/tsconfig.json`: `PASS` (exit code `0`).
  - `npm --prefix apps/web run build` (`Next.js 16.5.2 Turbopack`): `PASS` (exit code `0`, `51/51` static pages + all dynamic APIs & middleware).
  - Non-blocking deprecation warnings noted for future maintenance: React 18 support deprecated in Next 16 (removed in Next 17) and `middleware` convention deprecated in favor of `proxy`.

## Zod 4.6.7 security upgrade & zero production vulnerabilities

- Upgraded `@srm/validation` to `zod@4.6.7` (no `--force` used).
- `npm --prefix packages/validation run build`: `PASS` (exit code `0`, full Zod 4 compatibility).
- `npm audit --omit=dev --audit-level=high`: `PASS` (**`found 0 vulnerabilities`**).
- `npx tsc --noEmit -p apps/web/tsconfig.json`: `PASS` (exit code `0`).
- `npm --prefix apps/web run build` (`Next.js 16.5.2 Turbopack`): `PASS` (exit code `0`, compiled in `5.1s`, `51/51` static pages + all dynamic APIs & middleware).
