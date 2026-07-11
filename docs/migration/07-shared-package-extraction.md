# 07. Shared Package Extraction Plan

To enable a highly scalable monorepo, cross-cutting concerns must be extracted into independent NPM packages (workspaces) managed by Turborepo.

## 1. Packages to Extract

### `@app/validation`
- **Current:** Validation is implicitly handled via `if` checks in controllers and UI forms.
- **Target:** Zod schemas. `const ProductSchema = z.object({ name: z.string(), price: z.number() })`.
- **Why:** Used by both Mobile (React Hook Form) and Backend (Fastify Route Schemas) to guarantee contracts.

### `@app/auth`
- **Current:** `middleware/auth.js` in backend, `useAuthStore.js` in frontend.
- **Target:** Contains token signing logic, JWKS verification, and Tenant context generation.
- **Why:** Prevents security logic from being duplicated if we spin up new microservices or workers.

### `@app/events`
- **Current:** Does not exist (synchronous execution).
- **Target:** Contains Type definitions for Event payloads (e.g., `SaleCompletedEvent`) and BullMQ Publisher/Worker wrapper classes.
- **Why:** Strongly types the asynchronous message bus.

### `@app/ui`
- **Current:** `mobile/src/components` and `mobile/src/shared`.
- **Target:** A headless UI library utilizing generic React Native components that can also compile to Web.
- **Why:** The future React Web Dashboard must look identical to the Expo Mobile App.

### `@app/sync`
- **Current:** `syncService.js` embedded in the mobile app.
- **Target:** An agnostic sync engine.
- **Why:** If we build a desktop app (Electron) or a Web POS (IndexedDB), the sync logic (deltas, queueing, retries) is 100% reusable.

## 2. What Stays in Domain Packages?
- **Do not** put `Product` types in `@app/shared-types`. 
- `Product` belongs in `@app/inventory`. If the Sales package needs it, it imports `import type { Product } from '@app/inventory'`. This enforces strict DAG dependency graphs.
