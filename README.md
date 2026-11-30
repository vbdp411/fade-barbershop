# FADE Barbershop

A portfolio demo: the website for a fictional Brooklyn barbershop with real online booking. Pick a service, a barber (or "any available"), a day and a time, and the chair is yours in under a minute. The owner gets a small admin panel to see the day and block off time.

> The shop, barbers, address and phone number are fictional. Bookings are not real.

## What's inside

**For customers**

- Home, services and barbers pages in a bold "barber pole poster" style (Anton + Archivo, chalk / navy / pole red).
- A 5-step booking wizard: service → barber → date → time → details. Every choice lives in the URL, so Back and refresh just work. "Any available" spreads bookings across free barbers.
- Each booking gets a private link. From it, the customer can add the visit to their calendar (`.ics`) or cancel it.
- If two people grab the same slot at the same moment, exactly one wins. The other sees the three nearest free times instead of an error.

**For the owner** (`/admin`)

- Day schedule: one column per barber, plus breaks, time off and a "now" line. Stats for the day: appointments, expected revenue, how full the chairs are, who's next.
- Booking details with a two-step cancel.
- Time off: block a few hours or a whole day. Booked time can't be blocked, and blocked time disappears from online booking right away.

## How it works

- **Shop time, always.** The shop runs on New York time, whatever the visitor's or server's timezone. Days are `YYYY-MM-DD` keys in shop time; instants are UTC milliseconds. DST is handled in one place (`src/lib/time.ts`).
- **Slot engine** (`src/lib/slots/engine.ts`): pure functions that turn barber schedules, breaks, bookings and rules (15-minute grid, 2-hour lead time, 30-day horizon) into bookable times. Unit-tested.
- **No double booking, at two levels.** Each insert takes a per-barber lock (a Postgres advisory lock), re-checks for overlaps, then writes. On top of that, a Postgres `EXCLUDE` constraint makes overlapping confirmed bookings impossible at the database level.
- **Storage behind one interface** (`src/lib/data`). With `DATABASE_URL` set, data lives in Postgres (Neon, via Drizzle). Without it, an in-memory store is used, so the project runs with zero setup.
- **Demo filler.** So the calendar never looks empty, "already booked" slots are generated from a seeded random generator per barber and day. They're computed, not stored: the same on every server and never stale. Real bookings can't overlap them. Turn them off with `DEMO_FILLER=off`.
- **Private cancel links.** The link holds a random token; only its SHA-256 hash is stored. Booking pages are `noindex` and send no referrer.
- **Admin auth.** One password, one signed `httpOnly` cookie. Every admin page and Server Action checks it.
- **Accessible and calm.** Keyboard focus everywhere, 44px tap targets, AA contrast, and all motion turned off under `prefers-reduced-motion`. Content never depends on JavaScript to become visible.

## Stack

Next.js 16 (App Router, Cache Components, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + Lenis · Zod · Drizzle ORM · Neon Postgres · Vitest

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin, password `demo`.

Without a database, bookings live in memory and are gone when the server restarts. To use Postgres locally, see [Database](#database).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run db:generate` | Create a migration after changing `src/lib/data/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run db:studio` | Browse the database in Drizzle Studio |

### Environment variables

Copy `.env.example` to `.env.local`. All of them are optional.

| Variable | Default when unset | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | In-memory store | Postgres connection string (Neon: use the pooled one) |
| `ADMIN_PASSWORD` | Demo mode: password `demo`, shown on the login page; phone numbers masked | Admin password |
| `SESSION_SECRET` | Derived from the password | Key for signing the admin cookie |
| `DEMO_FILLER` | On | `off` hides the generated "already booked" slots |
| `NEXT_PUBLIC_SITE_URL` | Vercel's production URL, or `http://localhost:3000` | Absolute URL for Open Graph and sitemap |

## Database

1. Create a free project at [neon.tech](https://neon.tech) and copy the **pooled** connection string.
2. Put it in `.env.local`:
   ```
   DATABASE_URL=postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```
3. Create the tables:
   ```bash
   npm run db:migrate
   ```
4. Restart `npm run dev`. Bookings now survive restarts.

Barbers and services are kept in code (`src/content`). The database holds only what changes at runtime: `bookings` and `time_off`.

## Deploy to Vercel

1. **Push the repo to GitHub.**
2. **Import it on Vercel:** [vercel.com/new](https://vercel.com/new) → pick the repo. The defaults (framework Next.js, `npm run build`) are right; don't change them yet.
3. **Add a database.** In the Vercel project: **Storage → Create Database → Neon**, and connect it to the project. This sets `DATABASE_URL` for you. (Or create the database on neon.tech yourself and add `DATABASE_URL` under **Settings → Environment Variables**.)
4. **Run the migrations once**, from your computer, against that database:
   ```bash
   # put the same DATABASE_URL into .env.local, then:
   npm run db:migrate
   ```
5. **Choose how the admin behaves** (Settings → Environment Variables):
   - Public demo for your portfolio: leave `ADMIN_PASSWORD` unset. Anyone can sign in with `demo`, and phone numbers are masked.
   - Private admin: set `ADMIN_PASSWORD` to a strong password and `SESSION_SECRET` to a long random string (`openssl rand -base64 32`).
6. **Redeploy** (Deployments → ⋯ → Redeploy) so the new variables take effect.
7. **Check:** book a slot on the live site, open the booking link, and find the booking at `/admin`.

Why a database on Vercel? Each request can be served by a different server instance. With the in-memory store, a booking made on one instance won't exist on another, so its link may show "not found".

When you change the schema later: edit `schema.ts`, run `npm run db:generate`, commit the new file in `drizzle/`, and run `npm run db:migrate` against production before deploying.

## Project structure

```
src/
  app/
    (site)/          public pages: home, services, barbers, book, booking/[token]
    admin/           login, schedule, time off, Server Actions
    api/             availability, bookings, cancel, .ics
  components/        UI by area: home, booking, barbers, admin, layout, motion
  content/           barbers, services, shop details (fictional)
  lib/
    slots/           slot engine (pure, tested)
    booking/         create, cancel, availability, tokens, .ics
    data/            Repository interface, memory + Postgres, schema, demo filler
    admin/           admin auth and read models
    time.ts          shop-time helpers
drizzle/             SQL migrations
```

## Not included (on purpose)

- **Notifications.** `src/lib/notify.ts` is a no-op hook that runs after every booking and cancellation. A Telegram bot or SMS fits there without touching the booking flow.
- **Payments.** Customers pay at the shop.
- **Editing barbers and services in the admin.** They're code for now; moving them into the database is a contained change behind the `Repository` interface.
