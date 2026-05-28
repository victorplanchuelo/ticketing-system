# AGENTS.md

## Arquitectura

Este proyecto implementa:

- Modular Monolith
- Hexagonal Architecture
- CQRS desde el inicio
- Event Sourcing (parcial o completo)
- Domain-Driven Design (DDD estricto)

---

## Principios

### 1. Dominio primero

El dominio no depende de:
- Next.js
- Prisma
- frameworks
- infraestructura

---

### 2. CQRS obligatorio

Separación clara:

- Commands → mutan estado
- Queries → lectura optimizada

---

### 3. Value Objects obligatorios

Todo concepto relevante del dominio debe ser explícito:

Ej:
- TicketId
- SeatNumber
- Money
- MatchId

---

### 4. Event Sourcing

El sistema está preparado para:

- Event Store (PostgreSQL)
- Projections
- Rebuild de estado

---

### 5. Hexagonal Architecture

Cada módulo contiene:

/domain
/application
/infrastructure
/presentation

---

## Reglas estrictas

### Prohibido

- lógica de negocio en controllers
- acceso directo a DB desde UI
- usar Prisma fuera de infrastructure
- side effects en domain
- mezclar commands y queries

---

## Event Model

Todos los eventos deben incluir:

- eventName
- aggregateId
- timestamp
- correlationId
- payload

---

## Testing

Pirámide obligatoria:

1. Domain tests
2. Application tests
3. Integration tests
4. E2E tests

---

## Objetivo

Construir un sistema de ticketing robusto, auditable y consistente.

---

## Estructura de carpetas

La estructura base de carpetas será tal que:

ticketing-platform/
├── apps/
│   ├── web/              (Next.js)
│   ├── backoffice/       (Next.js)
│
├── services/
│   ├── workers/         (RabbitMQ consumers)
│
├── packages/
│   ├── shared/
│   ├── domain/
│   ├── cqrs/
│   ├── event-bus/
│   ├── config/
│
├── infra/
│   ├── docker/
│   ├── postgres/
│   ├── rabbitmq/
│
├── docs/
│
├── AGENTS.md
├── CLAUDE.md
├── docker-compose.yml
└── pnpm-workspace.yaml

# Documentation

- Detailed conventions with examples live in `docs/`.
- **Do NOT read all docs upfront.**
- When working on a task, use this map to find and read only the docs relevant to your task:

```
docs/
├── code-style.md
├── documentation-format.md
├── backend/
│   ├── api-routes-reflect-metadata.md
│   ├── dependency-injection-diod.md
│   ├── hexagonal-architecture.md
│   └── thin-api-routes.md
├── database/
│   ├── not-null-fields.md
│   ├── table-naming-singular-plural-convention.md
│   └── text-over-varchar-char-convention.md
└── testing/
    ├── mock-objects.md
    └── object-mothers.md
```