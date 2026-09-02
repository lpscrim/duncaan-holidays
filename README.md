# Dun Caan Holidays

A modern Next.js booking and property-content site for a Scottish accommodation business. The app supports:

- property landing pages
- grouped property / room listings
- booking flows with Stripe payment intents
- admin login and CMS-style editing
- Cloudinary image uploads and ordering
- rich-text content sections for about, host, and room copy
- Prisma-backed booking records and site content

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- Prisma ORM
- PostgreSQL
- NextAuth
- Stripe
- Cloudinary
- Vercel-ready deployment

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
copy .env.example .env.local
```

If you do not have an `.env.example`, create `.env.local` manually with the required values.

3. Add your local env variables, including at minimum:

```bash
DATABASE_URL="postgresql://..."
AUTH_SECRET="your-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
BEDS24_WEBHOOK_SECRET="your-webhook-secret"
NEXT_PUBLIC_BOOKING_ENABLED="true"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="your-password"
RESEND_API_KEY="re_..."
CONTACT_TO_EMAIL="you@yourdomain.com"
CONTACT_FROM_EMAIL="Website <noreply@yourdomain.com>"
```

4. Generate the Prisma client and sync the database:

```bash
npm run db:generate
npm run db:push
```

5. Seed the app if needed:

```bash
npm run db:seed
```

6. Start the app:

```bash
npm run dev
```

Then open http://localhost:3000

## Admin

The admin area is under `/admin` and includes:

- property configuration
- section editing
- image upload and ordering
- booking dashboard
- site config management

Default login credentials are usually supplied by the seed script or local env values.

## Production deployment

This project is designed for Vercel and a managed PostgreSQL database.

### Required environment variables

Set these in Vercel under Project > Settings > Environment Variables:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `BEDS24_WEBHOOK_SECRET`
- `NEXT_PUBLIC_BOOKING_ENABLED`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

Then deploy the repo and run:

```bash
npx prisma db push
```

## Useful commands

```bash
npm run dev
npm run build
npm run lint
npm run db:generate
npm run db:push
npm run db:seed
npm run db:studio
```

## Notes

- `app/sitemap.ts` generates the live sitemap from active property records.
- `app/robots.ts` blocks indexing in non-production environments.
- The public property pages are dynamically generated from the property and section records in Prisma.
- Content such as hero media, about copy, host facts, room sections, and price config are editable from the admin UI.
