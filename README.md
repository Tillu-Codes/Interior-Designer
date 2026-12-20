# Sienna Atelier

A responsive interior-design studio website built with React, TypeScript, Vite, and Three.js. It includes an interactive 3D room, a configurable palette, a project gallery with lightbox, services, process, testimonials, and a consultation form.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and pnpm 10.18.0.

```sh
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Set `DATABASE_URL` in `.env` to a MySQL connection before using the consultation form. The development server runs on port 3000 by default.

## Database

The Drizzle schema is in `drizzle/schema.ts`; consultation requests are stored in the `inquiries` table. Apply checked-in migrations with `pnpm db:migrate` after configuring `DATABASE_URL`. Do not run migrations against a database unless you intend to update its schema.

## Checks and production build

```sh
pnpm check
pnpm build
pnpm start
```

## Deploy to Cloudflare Workers

The repository includes `wrangler.jsonc`, which deploys the built Vite client as an assets-only Cloudflare Worker with SPA fallback.

- Build command: `pnpm build` (or `pnpm --filter sienna... run build`)
- Deploy command: `npx wrangler deploy`
- Assets directory: `dist/public` (produced by `vite build`, configured in `wrangler.jsonc`)

`wrangler.jsonc` also sets `build.command` to `pnpm build`, so `wrangler deploy` produces fresh assets even if the Workers Builds project has no separate build command configured. To verify what will be uploaded without deploying:

```sh
pnpm build
pnpm exec wrangler deploy --dry-run
```

Only the static client is deployed to Cloudflare. The Express + MySQL inquiry API in `server/` is not part of the Worker, so the consultation form cannot store submissions on the Cloudflare URL. Use a Node host (for example with the included `Dockerfile`) when the form and database are needed.

The downloadable ZIP bundles local copies of the generated interior images under `client/public/images/async-images` and uses local image paths. The hosted Manus project uses stable `/manus-storage/async-images/...` paths for those assets.

## Source layout

- `client/src/components/` — navigation, page sections, inquiry form, portfolio, and interactions.
- `client/src/three/` — 3D room, furniture, materials, camera, and scene helpers.
- `client/src/data/` and `client/src/config/` — content, portfolio projects, and site settings.
- `server/routers/` and `shared/` — consultation submission API and shared form schema.
- `drizzle/` — database schema and migrations.
