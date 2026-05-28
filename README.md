# Rvallecano — Ticketing Platform

Monorepo del sistema de ticketing para A.D. Rayo Vallecano.

## Requisitos

- Node.js 22+
- pnpm 11.3 (`corepack enable`)
- Docker (para infra local)

## Arranque rápido

```bash
# Instalar dependencias
pnpm install

# Levantar Postgres, Redis y RabbitMQ
make infra-up

# Arrancar apps en paralelo (web :3000, backoffice :3001)
pnpm dev
```

## Estructura

```
apps/
  web/           → Portal público (Next.js)
  backoffice/    → Panel de administración (Next.js)
packages/
  shared/        → Value objects y utilidades compartidas
  domain/        → Modelo de dominio puro
  cqrs/          → Contratos Command / Query
services/
  workers/       → Consumidores RabbitMQ (pendiente)
```

## Scripts

| Comando        | Descripción                              |
|----------------|------------------------------------------|
| `pnpm dev`     | Arranca todas las apps con Turbo         |
| `pnpm build`   | Build de producción                      |
| `pnpm test`    | Ejecuta tests (Jest)                     |
| `pnpm lint`    | Lint en todo el monorepo                 |
| `make checks`  | lint:fix + build + test                  |

## Convenciones

Ver `AGENTS.md` y `docs/` para arquitectura (DDD, CQRS, Event Sourcing, Hexagonal).
