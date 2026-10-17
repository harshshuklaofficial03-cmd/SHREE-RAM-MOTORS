# Shree Ram Motors — Workshop Management Platform

> Premium automotive workshop management system with customer mobile app, supervisor dashboard, and owner analytics.

## Architecture

| Component | Technology | Directory |
|-----------|-----------|-----------|
| Customer Mobile App | React Native + Expo + TypeScript | `apps/mobile/` |
| Supervisor Dashboard | Next.js + TypeScript + Tailwind CSS | `apps/supervisor-dashboard/` |
| Owner Dashboard | Next.js + TypeScript + Tailwind CSS | `apps/owner-dashboard/` |
| Shared Types | TypeScript | `packages/types/` |
| Shared Validation | Zod | `packages/validation/` |
| Shared Config | TypeScript | `packages/config/` |
| Backend | Supabase (PostgreSQL + Auth + Edge Functions) | `supabase/` |

## Prerequisites

- **Node.js** ≥ 20.x
- **npm** ≥ 10.x
- **Git** ≥ 2.x
- **Supabase CLI** (install via `npm install -g supabase`)
- **Expo CLI** (install via `npm install -g expo-cli`) — for mobile development

## Getting Started

### 1. Clone & Install

```bash
git clone <repository-url>
cd project_srm
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Fill in your Supabase project credentials
```

### 3. Build Shared Packages

```bash
npm run build
```

### 4. Development

```bash
# Run all apps in parallel
npm run dev

# Or run individual apps
npm run dev --workspace=@srm/supervisor-dashboard
npm run dev --workspace=@srm/mobile
```

### 5. Linting & Type Checking

```bash
npm run lint
npm run typecheck
npm run format:check
```

## Project Structure

```
project_srm/
├── apps/
│   ├── mobile/                  # Customer-facing React Native app
│   ├── owner-dashboard/         # Owner analytics & admin (Next.js)
│   └── supervisor-dashboard/    # Workshop operations (Next.js)
├── packages/
│   ├── types/                   # @srm/types — shared TypeScript types
│   ├── validation/              # @srm/validation — shared Zod schemas
│   └── config/                  # @srm/config — theme, constants
├── supabase/
│   ├── migrations/              # PostgreSQL migrations
│   ├── seed/                    # Demo seed data
│   └── functions/               # Supabase Edge Functions
├── docs/                        # Architecture docs & conventions
├── .env.example                 # Environment variable template
├── package.json                 # Root monorepo config
├── turbo.json                   # Turborepo task orchestration
└── tsconfig.base.json           # Shared TypeScript configuration
```

## Key Business Rules

1. **No mechanic accounts.** The Supervisor/Manager manages all workshop operations and updates job progress on behalf of workshop staff.
2. **All monetary values** are stored in **paise** (INR × 100) for precision.
3. **Authorization** is enforced at the database level via PostgreSQL Row Level Security (RLS).
4. **Demo data** is always clearly distinguished from real data.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) | ✅ |
| `RAZORPAY_KEY_ID` | Razorpay API key ID | Phase 5 |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret | Phase 5 |

## Conventions

See [docs/conventions.md](docs/conventions.md) for coding standards, error handling, and security rules.

## License

Private — © Shree Ram Motors. All rights reserved.
