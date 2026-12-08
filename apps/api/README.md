# `@mission100/api`

Express.js + TypeScript + Mongoose REST API powering Mission100 web and mobile clients.

## Scripts

```bash
pnpm --filter @mission100/api dev         # Start watch server (tsx watch src/server.ts)
pnpm --filter @mission100/api build       # Compile TypeScript (tsc)
pnpm --filter @mission100/api start       # Run server (tsx src/server.ts)
pnpm --filter @mission100/api type-check  # Type-check without emitting
pnpm --filter @mission100/api seed        # Run database seed (src/seed.ts)
```

## Environment

Configure variables from root [`.env.example`](../../.env.example) before starting the server. Default port is `4000`, with a health check at `GET /health`.
