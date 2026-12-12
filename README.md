# Duncaan Holidays

Booking and content site for a Scottish holiday accommodation business, with an admin area where the owners manage their own properties, rooms and copy.

**Live:** [duncaanholidays.com](https://duncaanholidays.com) · **Built:** October 2026 · Freelance client project

**Case study:** [lewisscrimgeour.com/projects/duncaan-holidays](https://lewisscrimgeour.com/projects/duncaan-holidays)

## Features
- Property landing pages with grouped property and room listings
- Booking flow with a date picker and Stripe payment intents, behind a site-wide feature flag. At the client's request, the live site currently takes booking requests through a contact form; instant booking can be switched on without code changes
- Admin login (NextAuth) with CMS-style editing of sections, rooms and rich text (Tiptap)
- Cloudinary image uploads and ordering from the admin area
- Booking records and site content stored with Prisma and PostgreSQL
- Contact form emails via Resend; guest reviews from Google

## Tech stack
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma, PostgreSQL, NextAuth, Stripe, Cloudinary, Resend, Tiptap, Vercel.

## My role
I designed and built the whole site and admin area, from brief to launch.

## Running locally
```bash
npm install
npx prisma generate
npm run dev     # http://localhost:3000
```
Needs your own database URL and NextAuth, Stripe, Cloudinary and Resend keys in `.env.local` (not included in the repo).
