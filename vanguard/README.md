# Vanguard Retreats

Curated performance and longevity retreats marketplace built with Next.js App Router, Prisma, and NextAuth.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Prisma + PostgreSQL
- NextAuth (Credentials)
- React Hook Form + Zod

## Setup

1) Install dependencies

```bash
pnpm install
```

2) Configure environment variables

```bash
cp .env.example .env
```

3) Run migrations + generate client

```bash
pnpm db:migrate
pnpm db:generate
```

4) Seed the database

```bash
pnpm db:seed
```

5) Start the app

```bash
pnpm dev
```

App will be available at http://localhost:3000

## Admin Access

- Admin login: /admin/login
- Seeded admin credentials are pulled from:
	- ADMIN_SEED_EMAIL
	- ADMIN_SEED_PASSWORD
- Allowlist: ADMIN_EMAILS (comma-separated)

## Notes

- Email notifications use a ConsoleEmailProvider stub (logs in dev).
- Retreat images are URL-based for MVP.
- Hero media expects /public/hero/hero.mp4 with /public/hero/hero.jpg as fallback (replace placeholders).

## Deployment (Vercel-ready)

Set production environment variables from .env.example and point DATABASE_URL to a managed Postgres instance.

## Scripts

- pnpm dev
- pnpm build
- pnpm start
- pnpm lint
- pnpm db:migrate
- pnpm db:generate
- pnpm db:seed
- pnpm data:outscraper
- pnpm data:normalize
- pnpm data:import

## Data Pipeline (Premium Inventory)

1) Generate Outscraper payloads

```bash
pnpm data:outscraper
```

2) Set Outscraper API vars in .env

- OUTSCRAPER_API_KEY
- OUTSCRAPER_API_URL
- OUTSCRAPER_AUTH_MODE (query or header)

3) Run Outscraper and save raw results

```bash
pnpm data:outscraper:run
```

4) Normalize results

```bash
pnpm data:normalize
```

5) Import to database

```bash
pnpm data:import
```
