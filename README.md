# Tatva Consultancy website

The website for [Tatva Consultancy](https://tatvaconsultancy.in/), Ahmedabad. Built with Next.js, TypeScript, Tailwind CSS and MongoDB.

## Run it locally

You need Node.js 20.9 to 24.

```bash
npm install
cp .env.example .env.local
npm run db:dev     # local MongoDB; leave it running and open a second terminal
npm run seed       # loads the 12 starter services, the client reviews and 3 draft blog posts
npm run admin -- yourname   # the main admin of /admin
npm run dev        # http://localhost:3000
```

The first `db:dev` downloads a MongoDB program for your system, about 800 MB. If you skip the database, remove `MONGODB_URI` from `.env.local` and the site shows its starter content.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript checks |
| `npm run lint` | Code style checks |
| `npm test` | Checks that every admin page and action asks for the right access, and every dashboard figure against visits with known answers. Uses a temporary database |
| `npm run seed` | Adds missing starter services, and the starter blog posts as drafts. Adds the client reviews if there are none. Never changes existing ones |
| `npm run admin -- <username>` | Creates the main admin of `/admin`, or changes the password of any account |
| `npm run seed -- --overwrite` | Resets the starter services, **replacing any edits**. Posts and reviews are never replaced |

## Where things are

| Path | Contents |
|---|---|
| `src/lib/site.ts` | Phone, email, address, Google rating and other business facts |
| `src/content/` | Starter services, starter blog posts (`posts/*.md`), client reviews (`testimonials.json`) and client logos |
| `src/lib/service-schema.ts` | What a service contains, and its validation |
| `src/lib/post-schema.ts`, `post-body.ts` | What a blog post and its text may contain |
| `src/lib/review-schema.ts` | What a client review contains, and its validation |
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
| `src/components/admin/` | Admin screens, including the dashboard and the service, post and review editors |
| `src/lib/admin/` | Sign-in, and loading and checking services, posts, reviews and users for the admin |
| `src/lib/admin/access.ts` | The parts of the admin, and who may open them |

See [DEPLOYMENT.md](DEPLOYMENT.md) to deploy, [DESIGN.md](DESIGN.md) for the look, and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for progress. The original Vite site and its Express backend are at the git tag `vite-original`.
