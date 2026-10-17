# Coding Conventions — Shree Ram Motors

## 1. TypeScript

- **Strict mode** is enforced via `tsconfig.base.json`
- Use `interface` for object shapes; `type` for unions, intersections, and computed types
- All shared types live in `@srm/types` — never duplicate type definitions across apps
- Use `as const` assertions for constant objects and arrays
- Avoid `any` — use `unknown` when the type is truly unknown, then narrow
- Enable `noUncheckedIndexedAccess` — always handle `undefined` from index access

## 2. Naming

| Element | Convention | Example |
|---------|-----------|---------|
| Files & directories | `kebab-case` | `job-card-list.tsx` |
| React components | `PascalCase` | `JobCardList` |
| Functions & variables | `camelCase` | `getActiveBookings` |
| Constants | `UPPER_SNAKE_CASE` | `DEFAULT_PAGE_SIZE` |
| Types & interfaces | `PascalCase` | `BookingStatus` |
| Enums | `PascalCase` (enum), `UPPER_SNAKE_CASE` (values) | `UserRole.SUPERVISOR` |
| Database columns | `snake_case` | `created_at` |
| API routes | `kebab-case` | `/api/job-cards` |

## 3. File Organization

```
src/
├── components/        # Reusable UI components
│   ├── ui/            # Generic primitives (Button, Input, Modal)
│   └── domain/        # Business-specific components (JobCardRow)
├── hooks/             # Custom React hooks
├── lib/               # Utilities, Supabase client, helpers
├── services/          # Data-fetching and business logic
├── app/ or pages/     # Routes (Next.js) or screens (Expo)
└── styles/            # Global styles & Tailwind config
```

## 4. Error Handling

### Client-side

```typescript
// Wrap async operations in try-catch with typed errors
try {
  const result = await bookingService.create(data);
  return result;
} catch (error) {
  if (error instanceof ValidationError) {
    // Show field-level errors in the form
  } else if (error instanceof AuthError) {
    // Redirect to login
  } else {
    // Show generic toast notification
    logger.error('Booking creation failed', { error, data });
  }
}
```

### Server-side (Edge Functions)

```typescript
// Always return structured ApiResponse<T>
return new Response(
  JSON.stringify({
    success: false,
    data: null,
    error: { code: 'INVALID_INPUT', message: 'Missing required field' },
  }),
  { status: 400, headers: { 'Content-Type': 'application/json' } },
);
```

### Rules

- Never swallow errors silently
- Log errors with context (operation name, user ID, relevant IDs)
- Use `ApiResponse<T>` wrapper for all API responses
- Validate inputs at the boundary (API entry points) using `@srm/validation` schemas
- Return user-friendly messages; log technical details server-side

## 5. Security

### Authentication

- Supabase Auth handles all authentication
- Customers use **phone OTP**
- Staff (Supervisor, Owner) use **email + password**
- Never store tokens in localStorage — use Supabase's built-in session management

### Authorization

- **Row Level Security (RLS)** is the primary authorization mechanism
- Every table MUST have RLS enabled — no exceptions
- RLS policies reference `auth.uid()` and a `user_roles` lookup
- Edge Functions perform additional server-side permission checks for sensitive operations

### Data Safety

- Never log sensitive data (passwords, tokens, full phone numbers)
- All environment variables holding secrets use `SUPABASE_SERVICE_ROLE_KEY` pattern (no `NEXT_PUBLIC_` prefix)
- Razorpay webhook signatures MUST be verified server-side
- Validate and sanitize all user input

### No Mechanic Accounts

There is no mechanic role in the system. If a future requirement arises, it must go through an architecture review to ensure RLS policies, role checks, and UI access controls are updated consistently.

## 6. State Management

- Use **React Query / TanStack Query** for server state (caching, refetching)
- Use **React Context** sparingly — only for truly global state (auth, theme)
- Avoid prop drilling beyond 2 levels — extract a context or use composition

## 7. Styling

### Web (Next.js dashboards)

- **Tailwind CSS** for utility-first styling
- Design tokens from `@srm/config/theme` inform the Tailwind config
- Component-specific styles use Tailwind classes — no CSS modules unless necessary
- Responsive: mobile-first breakpoints (`sm`, `md`, `lg`, `xl`)

### Mobile (React Native)

- **StyleSheet.create** for performance
- Design tokens from `@srm/config/theme` for consistency
- Use `spacing`, `colors`, `fontSize` from the shared theme

## 8. Monetary Values

- **All monetary values stored in paise** (INR × 100) to avoid floating-point issues
- Use `formatCurrency()` from `@srm/config` for display
- Database columns: `BIGINT` for amounts
- Never perform arithmetic on display strings

## 9. Git & Commits

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`
- Branch naming: `feature/xyz`, `fix/xyz`, `chore/xyz`
- One logical change per commit
- No secrets in commit history — ever

## 10. Testing (Future)

- Unit tests with **Vitest**
- Component tests with **React Testing Library**
- E2E tests with **Playwright** (web) and **Detox** (mobile)
- Test files co-located: `component.tsx` → `component.test.tsx`
