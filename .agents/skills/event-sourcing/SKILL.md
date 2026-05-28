---
name: event-sourcing
description: >-
  Applies event sourcing patterns for the Rvallecano ticketing platform: domain
  events, event store, projections, and rebuilds. Use when implementing
  aggregates that emit events, event persistence, read models, projections, or
  when the user mentions event sourcing, DomainEvent, or append-only logs.
---
# Event Sourcing

## When to use

Apply when state changes must be **auditable**, **replayable**, or derived from an **append-only event log**.

## Concept

Current state is derived from a sequence of immutable domain events — never by overwriting history.

Example events in ticketing:

- `SeatReserved`
- `PaymentConfirmed`
- `TicketIssued`
- `TicketCancelled`

## Event contract

All events extend `DomainEvent` from `@rvallecano/event-bus` and include:

| Field | Description |
|-------|-------------|
| `eventName` | Stable identifier (e.g. `ticket.issued`) |
| `aggregateId` | `Uuid` of the aggregate |
| `timestamp` | When the event occurred |
| `correlationId` | Traces a business flow across aggregates |
| `payload` | Serializable event data via `toPayload()` |

Aggregates record events with `this.record(event)` and application layer publishes `aggregate.pullDomainEvents()`.

## Workflow

1. **Domain**: define event classes extending `DomainEvent`; raise them inside aggregate methods.
2. **Application**: after persistence, publish events through the `EventBus` port.
3. **Infrastructure**: append events to PostgreSQL event store (append-only table).
4. **Projections**: subscribers build read models from events (separate tables/views).
5. **Rebuild**: replay events to reconstruct projections when schemas change.

## Rules

### Required

- Events are **immutable** — never edit or delete stored events.
- Store is **append-only**.
- Projections are disposable; truth lives in the event stream.
- RabbitMQ is only for **external integration** (email, notifications, QR) — not the event store.

### Forbidden

- Updating past events to "fix" bugs (add compensating events instead).
- Using RabbitMQ as the source of truth for domain state.
- Skipping `correlationId` on events that belong to the same user flow.

## Examples

### ✅ Good: Event raised inside aggregate

```typescript
export class TicketIssued extends DomainEvent {
  constructor(
    aggregateId: Uuid,
    correlationId: Uuid,
    private readonly ticketId: string,
  ) { super(aggregateId, correlationId); }

  get eventName(): string { return "ticket.issued"; }

  toPayload(): Record<string, unknown> {
    return { ticketId: this.ticketId };
  }
}

// Inside aggregate method:
this.record(new TicketIssued(this.aggregateId, correlationId, ticketId.toString()));
```

### ❌ Bad: Mutating stored event payload

```typescript
await eventStore.updatePayload(eventId, { seatNumber: "B-99" }); // forbidden
```

## Infrastructure notes

- Event store: **PostgreSQL** (see `docker-compose.yaml`)
- External async work: **RabbitMQ** via `services/workers/`
- Package: `packages/event-bus/` for ports; implementations in module `infrastructure/`

## Related docs

- `AGENTS.md` — Event Model section
- `docs/backend/hexagonal-architecture.md` — `AggregateRoot` with events
- `packages/event-bus/src/DomainEvent.ts`
