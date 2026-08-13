# Skye House Retreats

A Next.js booking and property site for a Scottish retreat / accommodation business. It includes:

- property landing pages
- room listings for BnB/group properties
- admin login and content management
- Cloudinary image management
- Stripe payment intent flow
- Prisma-based booking records

## Stack

- Next.js 16
- React 19
- Prisma ORM
- SQLite for local development
- Stripe for payments
- Cloudinary for media
- Vercel for hosting

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the local env file:

```bash
cp .env.local.example .env.local
```

3. Update the values in `.env.local` with your local configuration.

4. Run Prisma generate and database setup:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

5. Start the app:

```bash
npm run dev
```

Then open http://localhost:3000

## Production deployment on Vercel

This app is designed to deploy to Vercel, but production hosting still needs a real persistent database.

### Required Vercel project settings

Add these environment variables in the Vercel dashboard under Project > Settings > Environment Variables:

- `DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `AUTH_SECRET`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_CONNECTED_ACCOUNT_ID`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `BEDS24_WEBHOOK_SECRET`
- `NEXT_PUBLIC_FEATURABLE_WIDGET_ID`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_BOOKING_ENABLED`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

Then deploy the repo to Vercel and trigger a production deploy.

## Database hosting: what you need to do

Important: SQLite is fine for local development, but it is not the right production database for a Vercel serverless app.

For production, use a managed Postgres database such as:

- Vercel Postgres
- Neon
- Supabase Postgres
- Railway Postgres

### Recommended approach

Use Vercel Postgres or Neon and switch the Prisma datasource from SQLite to PostgreSQL.

You will need to update:

- `prisma/schema.prisma`
- `lib/prisma.ts`
- `prisma.config.ts`
- `prisma/seed.ts`

The main change is:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

And in Prisma client setup, use the standard `new PrismaClient()` pattern instead of the libSQL/SQLite adapter for production.

### Why this matters

- Vercel serverless functions do not keep local SQLite files reliable across cold starts
- SQLite is not a multi-instance production database
- booking and admin data must persist across deployments and requests

### Minimal production plan

1. Create a Postgres database in Vercel Postgres or Neon
2. Copy the connection string to `DATABASE_URL`
3. Run Prisma migrations or `prisma db push`
4. Redeploy the app
5. Test admin login and booking creation again

## Useful commands

```bash
npm run dev
npm run build
npm run lint
npm run db:generate
npm run db:push
npm run db:seed
```

## Notes

- `app/sitemap.ts` generates the live sitemap from active property records
- `app/robots.ts` blocks indexing in non-production environments
- Stripe, Cloudinary, and admin auth all require the production environment variables to be configured in Vercel
