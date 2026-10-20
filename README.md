# Shree Ram Motors — Workshop Management Platform

> Premium automotive workshop management system with customer mobile app, supervisor dashboard, and owner analytics.

## Architecture

| Component            | Technology                                    | Directory                    |
| -------------------- | --------------------------------------------- | ---------------------------- |
| Customer Mobile App  | React Native + Expo + TypeScript              | `apps/mobile/`               |
| Supervisor Dashboard | Next.js + TypeScript + Tailwind CSS           | `apps/supervisor-dashboard/` |
| Owner Dashboard      | Next.js + TypeScript + Tailwind CSS           | `apps/owner-dashboard/`      |
| Shared Types         | TypeScript                                    | `packages/types/`            |
| Shared Validation    | Zod                                           | `packages/validation/`       |
| Shared Config        | TypeScript                                    | `packages/config/`           |
| Backend              | MongoDB with Mongoose (Next.js Route Handlers) | `apps/web/src/app/api/`      |

## Prerequisites

- **Node.js** ≥ 20.x
- **npm** ≥ 10.x
- **Git** ≥ 2.x
- **MongoDB** (Local instance or MongoDB Atlas cluster)

## Getting Started

### 1. Clone & Install

```bash
git clone <repository-url>
cd project_srm
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
# Fill in your MONGODB_URI and AUTH_SECRET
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
├── docs/                        # Architecture docs & conventions
├── .env.example                 # Environment variable template
├── package.json                 # Root monorepo config
├── turbo.json                   # Turborepo task orchestration
└── tsconfig.base.json           # Shared TypeScript configuration
```

## Key Business Rules

1. **No mechanic accounts.** The Supervisor/Manager manages all workshop operations and updates job progress on behalf of workshop staff.
2. **All monetary values** are stored in **paise** (INR × 100) for precision.
3. **Authorization** is enforced on the server via session tokens and server-side role validation.
4. **Demo data** is always clearly distinguished from real database data.

## Environment Variables

| Variable                        | Description                                  | Required |
| ------------------------------- | -------------------------------------------- | -------- |
| `MONGODB_URI`                   | MongoDB connection URI                       | ✅       |
| `AUTH_SECRET`                   | Secret key for signing authentication tokens | ✅       |
| `NEXT_PUBLIC_APP_URL`           | Application public URL                       | ✅       |

## Conventions

See [docs/conventions.md](docs/conventions.md) for coding standards, error handling, and security rules.

## License

Private — © Shree Ram Motors. All rights reserved.
