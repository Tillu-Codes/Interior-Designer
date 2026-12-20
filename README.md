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

The downloadable ZIP bundles local copies of the generated interior images under `client/public/images/async-images` and uses local image paths. The hosted Manus project uses stable `/manus-storage/async-images/...` paths for those assets.

## Source layout

- `client/src/components/` — navigation, page sections, inquiry form, portfolio, and interactions.
- `client/src/three/` — 3D room, furniture, materials, camera, and scene helpers.
- `client/src/data/` and `client/src/config/` — content, portfolio projects, and site settings.
- `server/routers/` and `shared/` — consultation submission API and shared form schema.
- `drizzle/` — database schema and migrations.
