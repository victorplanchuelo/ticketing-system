---
name: backend-ddd
description: >-
  Implements backend modules with strict DDD and hexagonal architecture in the
  Rvallecano monorepo. Use when creating or changing domain entities, value
  objects, use cases, repositories, API routes, or modules under apps/ or
  packages/domain.
---
# Backend DDD

## When to use

Apply this skill when the task touches **domain logic**, **use cases**, **repositories**, **aggregates**, or **backend module structure**.

## Module layout

Each bounded context lives under a module with four layers:

```
modules/<context>/
├── domain/           # Entities, value objects, domain services, repo interfaces
├── application/      # Use cases (commands/queries handlers)
├── infrastructure/   # Postgres, Redis, DI bindings, event store adapters
└── presentation/     # Next.js API routes (thin)
```

Shared packages:

| Package | Responsibility |
|---------|----------------|
| `@rvallecano/shared` | Cross-cutting value objects (`Uuid`, etc.) |
| `@rvallecano/domain` | `AggregateRoot` and shared domain bases |
| `@rvallecano/cqrs` | `Command`, `Query`, handler interfaces |
| `@rvallecano/event-bus` | `DomainEvent`, `EventBus` ports |

## Workflow

1. Read only the docs needed for the task (see `AGENTS.md` map). Start with `docs/backend/hexagonal-architecture.md`.
2. Model the domain first: value objects → entity/aggregate → repository interface.
3. Implement use cases in `application/` depending on abstractions, not infrastructure.
4. Wire infrastructure in `infrastructure/` (Postgres, DIOD container).
5. Expose via thin API routes in `presentation/` or `apps/*/src/app/api/`.

## Rules

### Required

- Every relevant domain concept is a **value object** (`TicketId`, `SeatNumber`, `Money`, `MatchId`).
- **Repositories are interfaces** in domain; implementations live in infrastructure.
- Use cases are the **primary unit** of application logic.
- Aggregates extend `AggregateRoot` and emit events via `record()` / `pullDomainEvents()`.
- Decorate injectable classes with `@Service()` (DIOD). Container config in one file per module.
- API routes: first line `import "reflect-metadata"`; delegate to use cases only.

### Forbidden

- Framework imports in `domain/` (no Next.js, Prisma, postgres client).
- Business logic in controllers or API routes.
- Direct DB access from UI or presentation.
- Side effects inside domain entities (I/O, HTTP, messaging).
- Prisma outside `infrastructure/`.

## Examples

### ✅ Good: Value object + use case depending on abstraction

```typescript
// domain/TicketId.ts
export class TicketId {
  private constructor(private readonly value: string) {}
  static create(value: string): TicketId { /* validation */ return new TicketId(value); }
  toString(): string { return this.value; }
}

// application/IssueTicket.ts
@Service()
export class IssueTicket {
  constructor(private readonly repository: TicketRepository) {}
  async execute(command: IssueTicketCommand): Promise<void> { /* ... */ }
}
```

### ❌ Bad: Use case instantiates Postgres directly

```typescript
export class IssueTicket {
  async execute(command: IssueTicketCommand): Promise<void> {
    const client = postgres(process.env.DATABASE_URL!);
    await client`INSERT INTO tickets ...`;
  }
}
```

## Checklist before finishing

- [ ] Domain layer has zero infrastructure imports
- [ ] Explicit return types on all functions (see `docs/code-style.md`)
- [ ] Tests: domain tests first, then application tests
- [ ] New conventions documented via `create-doc` skill if patterns emerged

## Related docs

- `docs/backend/hexagonal-architecture.md`
- `docs/backend/dependency-injection-diod.md`
- `docs/backend/thin-api-routes.md`
- `docs/backend/api-routes-reflect-metadata.md`
- `docs/testing/object-mothers.md`
- `docs/testing/mock-objects.md`
