# CLAUDE.md

## Contexto

Sistema de ticketing para club de fútbol.

Arquitectura avanzada:
- CQRS
- Event Sourcing
- Hexagonal Architecture
- DDD estricto
- Monorepo

---

## Reglas clave

### Backend

- Use Cases son la unidad principal
- Domain puro sin dependencias
- Events como primera clase
- Repositories como interfaces

---

### Frontend

- No lógica de negocio compleja
- Solo orquestación
- Todo dominio en backend/modules

---

### CQRS

Commands:
- mutan estado
- generan eventos

Queries:
- solo lectura
- optimizadas

---

### Event Sourcing

- PostgreSQL como event store
- Projections separadas
- rebuild posible

---

### RabbitMQ

Solo para integración externa:
- emails
- notifications
- analytics
- QR generation

---

## Objetivo

Sistema altamente consistente, testable y evolutivo.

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