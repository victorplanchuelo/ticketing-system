---
name: cqrs
description: >-
  Separates commands and queries in the Rvallecano ticketing platform. Use when
  implementing write flows (mutate state), read flows (optimized queries),
  handlers, or when the user mentions CQRS, commands, queries, or use cases.
---
# CQRS

## When to use

Apply when the task **reads data**, **mutates state**, or defines **handlers** for either path.

## Core split

| Type | Purpose | Examples |
|------|---------|----------|
| **Command** | Mutate state, emit domain events | `ReserveSeat`, `ConfirmPayment`, `IssueTicket` |
| **Query** | Read-only, optimized for UI/reporting | `GetSeatsAvailability`, `GetTicketsByUser` |

Base contracts live in `@rvallecano/cqrs`:

- `Command` — abstract, exposes `commandName`
- `Query<TResult>` — abstract, exposes `queryName`
- `CommandHandler<TCommand>` — `handle(command): Promise<void>`
- `QueryHandler<TQuery, TResult>` — `handle(query): Promise<TResult>`

## Workflow

### Commands (write)

1. Define a command class extending `Command` with a stable `commandName`.
2. Implement a `@Service()` handler in `application/`.
3. Handler loads aggregate → executes domain behavior → persists → publishes `pullDomainEvents()` via `EventBus`.
4. Expose through a POST API route (thin layer).

### Queries (read)

1. Define a query class extending `Query<TResult>`.
2. Implement handler reading from **projections** or read-optimized repositories — never mutate aggregates.
3. Expose through a GET API route returning DTOs/primitives.

## Rules

### Required

- **Never mix** read and write in the same handler or use case.
- Commands return `void` or an identifier; queries return read models / DTOs.
- One handler per command/query (single responsibility).
- Query handlers must not emit domain events or call write repositories.

### Forbidden

- Reusing the same class for command and query.
- Loading an aggregate inside a query handler to "just read one field".
- Side effects (emails, RabbitMQ) inside command handler logic — delegate to event subscribers/workers.

## Examples

### ✅ Good: Separate command and query

```typescript
// ReserveSeat.ts (command)
export class ReserveSeat extends Command {
  readonly commandName = "seat.reserve";
  constructor(
    readonly matchId: string,
    readonly seatNumber: string,
    readonly userId: string,
  ) { super(); }
}

// GetSeatsAvailability.ts (query)
export class GetSeatsAvailability extends Query<SeatAvailabilityDto[]> {
  readonly queryName = "seat.get_availability";
  constructor(readonly matchId: string) { super(); }
}
```

### ❌ Bad: Single handler reads and writes

```typescript
export class SeatService {
  async getAndReserve(matchId: string, seat: string): Promise<SeatDto> {
    const seats = await this.repo.findAll(matchId);
    await this.repo.save({ ...seats, [seat]: "reserved" });
    return seats;
  }
}
```

## Related docs

- `docs/backend/hexagonal-architecture.md`
- `docs/backend/thin-api-routes.md`
- `packages/cqrs/src/index.ts`
