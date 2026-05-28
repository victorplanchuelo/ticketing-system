---
name: frontend
description: >-
  Builds UI in the Rvallecano Next.js apps (web and backoffice) without domain
  logic. Use when creating pages, components, features, or client/server
  orchestration in apps/web or apps/backoffice.
---
# Frontend

## When to use

Apply when the task touches **UI**, **pages**, **components**, or **client-side orchestration** in `apps/web` or `apps/backoffice`.

## Stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript** (strict, tabs — see `docs/code-style.md`)
- Monorepo packages via `transpilePackages` (no domain logic in UI)

## App responsibilities

| App | Port | Purpose |
|-----|------|---------|
| `apps/web` | 3000 | Public ticketing portal |
| `apps/backoffice` | 3001 | Admin / operations panel |

## Structure (per app)

```
src/
├── app/              # Routes, layouts, API routes (thin)
├── features/         # Feature modules (UI + orchestration)
├── components/       # Shared presentational components
└── services/         # API clients, fetch wrappers
```

## Workflow

1. Identify if the change is **UI-only** or needs **backend support** — domain belongs in backend modules/packages.
2. Build presentational components with props; no business rules in JSX.
3. Orchestrate data fetching in server components, route handlers, or thin client hooks.
4. Call backend via **CQRS API endpoints** (commands POST, queries GET) — never access DB from UI.
5. Run `pnpm lint` in the affected app.

## Rules

### Required

- **No domain logic** in frontend — validation of business rules happens in backend use cases.
- UI + orchestration only: fetch, display, submit forms, handle loading/error states.
- Consume APIs through typed clients or fetch wrappers in `services/`.
- Shared types come from packages or API DTOs — do not duplicate domain models in UI.

### Forbidden

- Direct database access from components or `app/` routes (except thin API delegation).
- Importing infrastructure (postgres, redis) in apps.
- Mixing command and query calls into a single "god" service method.
- Complex business branching in React components.

## Examples

### ✅ Good: Component delegates to API

```typescript
// features/tickets/getTickets.ts
export async function getTicketsByUser(userId: string): Promise<TicketDto[]> {
  const response = await fetch(`/api/tickets?userId=${userId}`);
  if (!response.ok) throw new Error("Failed to load tickets");
  return response.json() as Promise<TicketDto[]>;
}

// components/TicketList.tsx — renders props only
export function TicketList({ tickets }: { tickets: TicketDto[] }): React.ReactElement {
  return <ul>{tickets.map((t) => <li key={t.id}>{t.seat}</li>)}</ul>;
}
```

### ❌ Bad: Seat availability calculated in component

```typescript
export function SeatMap({ seats }: { seats: Seat[] }) {
  const available = seats.filter((s) => !s.reserved && s.price > 0 && s.section !== "VIP");
  // business rules belong in domain/query handler, not here
}
```

## Related docs

- `docs/backend/thin-api-routes.md`
- `docs/code-style.md`
- `AGENTS.md` — Frontend rules
