# Tatva Consultancy website

The website for [Tatva Consultancy](https://tatvaconsultancy.in/), Ahmedabad. Built with Next.js, TypeScript, Tailwind CSS and MongoDB.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run db:dev     # local MongoDB; leave it running and open a second terminal
npm run seed       # loads the 12 starter services
npm run admin -- yourname   # an account for /admin
npm run dev        # http://localhost:3000
```

The first `db:dev` downloads a MongoDB program for your system. If you skip the database, remove `MONGODB_URI` from `.env.local` and the site shows its starter content.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript checks |
| `npm run lint` | Code style checks |
| `npm test` | Checks every dashboard figure against visits with known answers, in a temporary database |
| `npm run visits:upgrade` | Prepares visits recorded by the old website for the dashboard |
| `npm run seed` | Adds missing starter services, and never changes existing ones |
| `npm run admin -- <username>` | Creates an admin account for `/admin`, or changes its password |
| `npm run seed -- --overwrite` | Resets the starter services, **replacing any edits** |

## Where things are

| Path | Contents |
|---|---|
| `src/lib/site.ts` | Phone, email, address, Google rating and other business facts |
| `src/content/` | Starter services, client letters and client logos |
| `src/lib/service-schema.ts` | What a service contains, and its validation |
| `src/lib/post-schema.ts`, `post-body.ts` | What a blog post and its text may contain |
| `src/lib/media.ts` | Shrinks and stores the pictures in blog posts |
| `src/lib/seo.ts` | Page titles, descriptions and social previews |
| `src/lib/structured-data.ts` | Business, service, blog post and breadcrumb data for search engines |
| `src/lib/redirects.ts` | Sends old addresses to new ones, or shows the 404 page |
| `src/app/social/` | Draws the preview pictures shown when a page is shared |
| `src/lib/enquiry-fields.ts` | Phone and email rules shared by the enquiry forms |
| `src/lib/enquiry-message.ts` | Writes the WhatsApp message that the contact form opens |
| `src/lib/analytics/` | Counting visits, working out the dashboard figures, and the CSV and PDF files |
| `src/app/(site)/` | Public pages |
| `src/app/admin/` | Admin pages, and the actions that save changes |
| `src/app/api/` | Endpoints that count visits, and open WhatsApp when JavaScript has not loaded |
| `src/components/site/` | Page sections and shared parts |
| `src/components/admin/` | Admin screens, including the dashboard and the service and post editors |
| `src/lib/admin/` | Sign-in, and loading and checking services and posts for the admin |
| `admin-backend/` | The previous Express backend, kept for reference. Its features have been moved, and nothing here uses it |

See [DEPLOYMENT.md](DEPLOYMENT.md) to deploy, [DESIGN.md](DESIGN.md) for the look, and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for progress. The original Vite site is at the git tag `vite-original`.
