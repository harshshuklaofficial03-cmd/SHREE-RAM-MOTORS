# Production Deployment Guide — Shree Ram Motors ($0 Target)

**Prerequisite Status:** **STOP BEFORE DEPLOYING — NOT YET READY FOR PRODUCTION CUTOVER**  
See `PRODUCTION_READINESS_REPORT.md` and Section 1 below for mandatory pre-deployment gates.

---

## 1. Mandatory Pre-Deployment Gates

Do **not** deploy to live customers until all four prerequisites below are completed:

1. **Configure & Verify MongoDB Atlas (`MONGODB_URI`) Locally First:**
   - Provision a **$0 MongoDB Atlas M0 Free Cluster** (Mumbai `ap-south-1`, MongoDB 7/8, zero credit card required).
   - Create a dedicated least-privilege database user with `readWrite` permission scoped solely to database `shree_ram_motors_prod` (plus a separate `shree_ram_motors_staging` user/database for staging).
   - Set `MONGODB_URI` in **`apps/web/.env.local`** (and root `.env.local` for CLI tools).
   - Run database verification & E2E tests:
     ```bash
     node scripts/db-tool.js test
     node scripts/db-tool.js verify-all
     ```
2. **Resolve Live `workerd` Proof-of-Concept Verification (`cloudflare-poc` branch):**
   - Test `poc-cloudflare` (on branch `cloudflare-poc`) inside WSL2/Linux `workerd` or an isolated staging `workers.dev` preview deployment with a **staging** `MONGODB_URI` to prove `mongoose@9.11.2`, `unenv/whatwg-url`, TCP/TLS connectivity, and `MongoDbGateway` Durable Object `crypto.scrypt` execution cleanly.
3. **Complete Phase 4 Reliability Hardening:**
   - Implement endpoint rate limiting, duplicate booking/payment idempotency guards, dashboard pagination caps, and compound MongoDB indexes listed in `SECURITY_CHECKLIST.md`.
4. **Confirm Architecture Approval (Option B vs Option C vs Paid Node):**
   - Explicitly approve refactoring `apps/web` into static Cloudflare Workers Static Assets + Workers/DO API Router (Option B) before running production cutover.

---

## 2. Step-by-Step MongoDB Atlas M0 Configuration (Do Now for Local Testing)

1. Log in to **MongoDB Atlas** (`cloud.mongodb.com`) with no billing card needed.
2. Select **Create** → **M0 FREE** → Provider **AWS** → Region **Mumbai (`ap-south-1`)**.
3. Under **Database Access**, create user `srm_app_user` with a freshly generated 24+ character alphanumeric password (no special URL characters requiring manual encoding like `@`, `/`, `:`, or URL-encode them). Restrict built-in role to `readWriteAnyDatabase` or custom role `readWrite@shree_ram_motors`.
4. Under **Network Access**:
   - For **local testing**: click **Add Current IP Address**.
   - Later for **Cloudflare Workers serverless deployment**: Workers have no static outbound IP list, so add `0.0.0.0/0` **only** together with separate staging/prod credentials and 32+ char DB passwords.
5. Open **`apps/web/.env.local`** and root **`.env.local`** and paste your URI:
   ```env
   MONGODB_URI=mongodb+srv://srm_app_user:<url-encoded-password>@<your-cluster>.mongodb.net/shree_ram_motors?retryWrites=true&w=majority
   ALLOW_DEMO_MODE=false
   ```
   *(Verify `.gitignore` still excludes `.env.local`; NEVER commit this file).*
6. Verify connection and run isolated database integrity check:
   ```bash
   node scripts/db-tool.js test
   node scripts/db-tool.js verify-all
   ```
7. Bootstrap Admin & Manager accounts (setting strong passwords via shell env — never commit or log passwords):
   ```powershell
   $env:SEED_OWNER_PASSWORD="<strong-admin-password>"
   $env:SEED_SUPERVISOR_PASSWORD="<strong-manager-password>"
   node scripts/db-tool.js seed
   ```
8. Build & run the isolated end-to-end persistence verification:
   ```powershell
   Remove-Item -Recurse -Force apps/web/.next -ErrorAction SilentlyContinue
   npm run build:web
   npm exec --workspace=@srm/web -- next start -p 3005
   ```
   In a second terminal:
   ```powershell
   $env:E2E_OWNER_PASSWORD="<strong-admin-password>"
   node apps/web/tests/verify-db-e2e.mjs
   ```
   Then restart `next start -p 3005` and verify cross-restart persistence:
   ```powershell
   $env:E2E_PHASE="verify-after-restart"
   $env:REF_JC="<printed-job-card>"
   $env:REF_INV="<printed-invoice>"
   $env:TEST_PHONE="<printed-phone>"
   node apps/web/tests/verify-db-e2e.mjs
   ```

---

## 3. Target Free Cloudflare Deployment Workflow (After Option B Approval)

1. **Private GitHub Repository:**
   - Ensure repository visibility is **Private** on GitHub (`git push` only source code, never `.env.local` or backup archives).
   - Store `CLOUDFLARE_API_TOKEN` (scoped to *Workers Scripts: Edit* + *Workers Assets*) only inside GitHub Repository Encrypted Secrets (if using GitHub Actions CI).
2. **Pre-Sized Workshop Imagery ($0 Transformation Usage):**
   - Place genuine compressed WebP workshop photos (`< 250 KB` each) under `apps/web/public/images/gallery/` and configure `<Image unoptimized />` for static asset delivery so monthly Cloudflare Images transformation count stays **0 / 5,000** (avoiding `9422` quota failures).
3. **Production & Staging Secrets (Wrangler):**
   - Never put `MONGODB_URI` or `AUTH_SECRET` in `wrangler.jsonc`. Inject securely per environment:
     ```bash
     # Staging environment (uses shree_ram_motors_staging DB)
     npx wrangler secret put MONGODB_URI --env staging
     npx wrangler secret put AUTH_SECRET --env staging

     # Production environment (uses shree_ram_motors_prod DB)
     npx wrangler secret put MONGODB_URI --env production
     npx wrangler secret put AUTH_SECRET --env production
     ```
4. **Zero-Cost Domain (`*.workers.dev`) & Automatic HTTPS:**
   - Staging deploys to `https://srm-staging.<account>.workers.dev` with managed TLS certificate included free.
   - Production deploys to `https://shree-ram-motors.<account>.workers.dev` (zero domain registration cost; later a custom `.in`/`.com` domain can be attached on Cloudflare DNS Free plan whenever approved).
5. **Deploy Verification Checklist:**
   - `GET /` / `/services` / `/book` / `/track` return `200`, `0` console errors, Hindi (`हिन्दी`) toggle works cleanly.
   - `GET /api/health` returns `200 { status: "healthy", database: "mongodb", connected: true }`.
   - Protected `/api/dashboard/overview` without cookie returns `401`.
   - Execute `verify-db-e2e.mjs` against staging before promoting to production.
6. **Instant Rollback Procedure:**
   - List recent immutable Worker deployments:
     ```bash
     npx wrangler deployments list --env production
     ```
   - Revert immediately to the prior known-good version within seconds:
     ```bash
     npx wrangler rollback --env production
     ```

---

## 4. Free Uptime & Atlas Keep-Alive Monitoring ($0)

- **Cloudflare Quota Budget Check:** Do NOT poll every 10 seconds (wastes Workers/DO quota).
- **Recommended Zero-Cost Monitor:** Configure **1** free HTTP check (e.g., UptimeRobot Free `5-minute` interval OR a GitHub Actions scheduled cron every 6 hours) targeting `GET /` (0 Worker CPU) and a **6-hour interval** targeting `GET /api/health` (`4 pings/day` = `< 0.01%` of Workers 100k/day limit, AND keeps MongoDB Atlas M0 active well inside its **30-day inactivity pause threshold**!).
- **Strict Rule Compliance:** Monitor solely for uptime alerts & Atlas cluster liveliness — never generate artificial traffic to circumvent provider limits.
