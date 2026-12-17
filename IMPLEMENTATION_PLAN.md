# Tatva Consultancy: Next.js migration and new features

Written 16 December 2026, from a read of the full codebase and the live site.
Each phase ends in a working, committed state. Tick items off as they land.

## 1. What is there today

| Area | Current state |
|---|---|
| Public site | Vite + React 18 single-page app, 14 routes, hosted on Netlify |
| Backend | Separate Express app in `admin-backend/`, live site points to `tatva-consultancy.onrender.com` |
| Database | MongoDB Atlas, one collection (`visits`) |
| Admin | Login, traffic dashboard, live visitor list, CSV/PDF export |

### Problems found

**SEO**
- Every URL returns the same 517-byte empty page with the same title. Content only exists after JavaScript runs.
- No meta descriptions, canonical URLs, social previews or structured data.
- `/sitemap.xml` and `/robots.txt` return the HTML page, because the files do not exist.
- Unknown URLs return status 200 instead of 404.
- Header, footer and service cards navigate with `<button>` clicks, so crawlers find no links to the service pages.
- Four desktop carousel images are about 1.2 MB each.

**Enquiries**
- All 12 service pages have a form whose submit handler only calls `preventDefault()`. Nothing is sent, and the visitor gets no message.
- The homepage form stores nothing. It opens WhatsApp after a delay (which some browsers block as a popup) and shows success either way. If the visitor does not press send in WhatsApp, the lead is lost.

**Dashboard accuracy**
- The live backend on Render did not answer its health check on 16 December 2026 (three tries, over four minutes in total). While it is down, visits are not recorded and admin login cannot work. Cause not confirmed: the server only starts after it reaches MongoDB, so check the Render logs and Atlas first.
- The chart groups days in UTC, so visits from midnight to 5:30 AM India time land on the previous day.
- Today's partial count is compared with all of yesterday, so it looks like a drop every morning.
- "Unique visitors" counts IP addresses. People sharing a mobile network or office count as one.
- Bots and the admin's own visits are counted.
- Visit time comes from the visitor's device clock.
- The original referrer is repeated on every page of a visit, which inflates sources.
- City lookup depends on a rate-limited free service, then falls back to "Unknown".
- Failed refreshes are hidden, so old numbers look current.
- It reports traffic only. It says nothing about enquiries, which is what the business needs.

**Security**
- The admin password is stored and compared as plain text, with no limit on login attempts.
- IPv6 addresses are shown unmasked in the live list.

## 2. Target design

One Next.js app replaces both the Vite site and the Express backend.

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript strict | Real HTML per URL |
| Styling | Tailwind 4 with named design tokens | Already in use; replaces hundreds of inline colours |
| Database | Existing MongoDB Atlas through Mongoose | Keeps visit history |
| Public pages | Pre-rendered, refreshed when admin saves | Fast, and edits appear without a redeploy |
| Admin auth | Hashed password, signed httpOnly cookie, login rate limit | Same origin, no cross-site cookies |
| Blog editor | Tiptap, HTML sanitised on the server | Headings, lists, links, images, tables |
| Image uploads | Resized to WebP, stored in MongoDB, served from a cached route | No extra account, works on any host |
| Hosting | Not our decision: another person deploys | The app runs on any Node host (`npm run build`, `npm start`) with MongoDB and a few environment variables |

Unused packages (MUI, Emotion, react-dnd, react-slick and others) and the unused 46-file UI kit are dropped. Today the app really uses only React, the router, `lucide-react` and `recharts`.

### Structure

```
src/app/(site)/            home, about-us, contact, services, services/[slug], blogs, blogs/[slug]
src/app/admin/login/
src/app/admin/(panel)/     overview, enquiries, services, blogs, visitors
src/app/api/               track, enquiries, media, admin export
src/app/sitemap.ts  robots.ts  not-found.tsx
src/components/            site/, admin/, shared/
src/lib/                   db, auth, analytics, seo, validation
src/models/                Visit, Enquiry, Service, Post, Media, Redirect
scripts/seed-services.ts   loads the current 12 services
```

### Data

- **Service**: title, slug, short description, icon, features, price label, order, status (draft, published, archived), SEO title and description, and ordered content sections.
- **Service sections**: text, card grid, steps, table, checklist, two-column, FAQ. These cover every layout on the current 12 pages, including the ISO comparison table and MSME classification.
- **Post**: title, slug, excerpt, cover and alt text, body, category, tags, author, status, published date, SEO fields.
- **Enquiry**: name, phone, email, service, message, source page, referrer, status (new, contacted, in progress, won, lost), notes, timestamps.
- **Visit**: existing fields stay. Adds anonymous visitor ID, session ID, traffic source and a bot flag.
- **Redirect**: old path to new path, written automatically when a slug changes.

## 3. Phases

### Phase 0. Repository
- [x] Git repo with the original project as the first commit, tagged `vite-original`
- [x] Secrets and build output excluded

### Phase 1. Next.js foundation and page migration (done)
- [x] Next.js app at the project root; old Vite files removed once each page is ported
- [x] Shared layout, header, footer, floating button, using real links
- [x] Home and About ported, keeping every existing URL and `/#section` anchor
- [x] Service model, seed script, one `services/[slug]` template replacing 12 near-duplicate files
- [x] New `/services` and `/contact` pages
- [x] Invented numbers replaced as listed in section 5
- [x] Google rating with a link to the listing (live reviews wait for the API key)
- [x] Copyright set to 2026 and then derived from the current year, so it never goes stale

**Done when:** all 14 existing URLs return full HTML, and a text comparison against the old pages shows no lost content apart from the claims removed on purpose.

The design is the original one, as the owner asked: same colours, text colours, font, hero, carousel and layouts, checked page by page against the old site. Pills, heading dashes and long dashes were removed here instead of in Phase 7. `DESIGN.md` records the look. The admin dashboard is not in the new app until Phases 4 and 6.

### Phase 2. SEO (done)
- [x] Unique title, description, canonical and social preview per page
- [x] `sitemap.xml` and `robots.txt`, generated from published content
- [x] Structured data: ProfessionalService, WebSite, Service and BreadcrumbList. BlogPosting comes with the blog.
- [x] Real 404s, permanent redirects for moved pages, `/admin` set to noindex. Admin will write the redirects when a slug changes.
- [x] Optimised images and a self-hosted font

**Result (local production build, December 2026):** Lighthouse mobile scores 99 to 100 for performance and 100 for SEO on the pages tested. All pages show their text with JavaScript blocked. Structured data passed a local check of required fields. Run Google's Rich Results Test once the site is live.

**Known gap:** accessibility scores 94 to 96 because white text on the brand orange has low contrast. The colours were kept as they were in the original design.

### Phase 3. Enquiries that arrive (done)
- [x] Service page form saves the enquiry as soon as the visitor presses send
- [x] Visitor then lands on `/contact` with name, email, phone and service filled in, to add a message and confirm
- [x] Confirming updates the same enquiry, so there are no duplicates, and leaving early still keeps the lead
- [x] Personal details pass through session storage, never the URL
- [x] WhatsApp becomes a clear button after saving, not an automatic popup
- [x] Success appears only once saved; errors keep what was typed and offer phone and WhatsApp
- [x] Server validation, hidden spam trap, rate limit
- [x] Optional email alert for each new enquiry, off until email credentials are supplied

**Result:** a test enquiry from each of the 12 services was saved once, with the right service. They were checked in the database, because the admin inbox arrives in Phase 6.

Enquiries caught by the spam trap are saved and marked `isSpam`, with no email, so a real one is never lost. Those sent from a service page but not finished on the contact form have `confirmed: false`. The inbox should show both. Alert emails were tested against a local stand-in, not a real mail account.

### Phase 4. Admin foundation and service management

> **Status, 17 December 2026:** built and tested on the local database. Still to do:
> compare the editor preview with the live page for all 12 services, check the editor at
> 375 and 768 px, run the interface guidelines check, and update DESIGN.md and DEPLOYMENT.md.
> Create an admin account with `npm run admin -- <username>`.
- [ ] New admin shell, secure login, and a permission check in every server action
- [ ] Service list: search, filter, reorder, publish or unpublish
- [ ] Add and edit with section builder, SEO fields, unsaved-change warning and preview
- [ ] Delete moves to archive with restore; permanent delete needs a second confirmation
- [ ] Header, footer, homepage, contact dropdown and sitemap all read from this one list

**Done when:** a new service added in admin appears everywhere on the site without a deploy.

### Phase 5. Blogs
- [ ] `/blogs` with categories and pagination, `/blogs/[slug]` with related posts and a link to a relevant service
- [ ] Admin list, create, edit, preview, publish, unpublish, delete
- [ ] Cover and inline image upload with required alt text
- [ ] Blog link in the navigation, posts in the sitemap, RSS feed

**Done when:** create, edit, publish and delete all work end to end, and drafts are not reachable publicly.

### Phase 6. Dashboard
Overview, in the order an owner needs it:
- [ ] **Needs attention:** new enquiries not yet contacted, oldest first, with call and WhatsApp buttons
- [ ] **Key numbers:** enquiries, visitors, enquiry rate, won; each compared with an equal previous period
- [ ] **Trend:** visitors and enquiries over time, with today, 7, 30, 90 day and custom ranges
- [ ] **By service:** views, enquiries and enquiry rate, to show which services sell
- [ ] **Sources, pages, cities, devices:** clicking any row filters the whole dashboard
- [ ] Enquiries inbox with search, status, notes, CSV export, a spam filter and a mark for unfinished enquiries
- [ ] Live visitors and CSV/PDF export kept, both following the selected range

Accuracy rules:
- [ ] All days use India time; "today so far" compares with yesterday up to the same hour
- [ ] Server clock, bot filtering, and admin visits excluded
- [ ] Visitors counted by anonymous ID; sessions end after 30 minutes idle
- [ ] City from whichever location headers the host sends (Vercel, Netlify, Cloudflare), falling back to an IP lookup, with "Unknown" shown as unknown
- [ ] Last-updated time always visible, and failed refreshes say so
- [ ] Every metric has a short definition, and tests with known data check every figure

Limit to expect: old visits can be regrouped into India time, but they hold no visitor ID or full browser string. Visitor counts are fully accurate only from launch, so the dashboard marks that date.

**Done when:** figures match direct database counts for the same range.

### Phase 7. UI polish
The public site keeps its original look. This phase fixes faults and does not redesign.
- [x] `DESIGN.md` written from the original look
- [x] Label pills, badge pills, heading dashes and long dashes removed
- [ ] New blog and admin pages match `DESIGN.md`
- [ ] Keyboard access, focus states, contrast and reduced motion on every page
- [ ] Checked at 375, 768 and 1440 px, then reviewed against web interface guidelines

### Phase 8. Handover
Deployment is done by someone else. Our job ends with code they can deploy without asking us questions.
- [ ] Full test pass: clean install, build, types, lint, forms, admin, links
- [ ] No host-specific code; builds without a database connection
- [ ] `.env.example` lists every variable with a one-line explanation
- [ ] `DEPLOYMENT.md`: requirements, variables, database seed, first admin login, backup, checks after launch, rollback
- [ ] Health check at `/api/health`
- [ ] Notes for the deployer: back up the database first, switch the domain, submit the sitemap to Search Console, retire the old Render backend

**Done when:** a fresh clone can be set up and run using only `DEPLOYMENT.md`.

## 4. Working rules

- One branch per phase, merged when its "done when" is met.
- Development never uses the live database. The current `.env` points to Atlas, so a separate local database comes first.
- We do not deploy, change live data or touch the domain. The handover covers what the deployer needs.

## 5. Content decisions

Confirmed by the owner on 16 December 2026:

- **Confirmed true and kept:** ISO 9001 certified, MCA authorised, zero rejection rate, same-day and 2-hour response, registrations started within 24 hours, and CA, CS and attorneys on the team.
- **Founded in 2016.** Replaces every "2014", "2022", "10+ years" and "20+ years".
- **The site's numbers are invented and must go.** None of them are carried into the new site:

| Claim | Where | Replacement |
|---|---|---|
| 5,000+, 1000+, 500+ businesses or clients | Hero, About, Why Choose Us, About page | Removed |
| 98% client satisfaction | Hero | Real Google rating |
| 20+ and 10+ years | Hero, About, Why Choose Us | "Since 2016" |
| 50+ experts, 50+ services | About, About page | The 12 services actually listed |
| 4.9/5 from 800+ reviews | Why Choose Us | Real Google rating |
| 48 hrs average processing | Hero | "24 hrs to start most registrations" |
| "Thousands of founders" | Process | Removed |

- **Google reviews.** The listing showed **4.8 stars from 111 reviews** on 16 December 2026.
  - Rating, count and up to five reviews (Google's limit) come from the official Google Places API, credited and linked to Google. This needs an API key from the owner's Google Cloud account.
  - Until the key exists, show the rating and count with a link to the listing. Review text is not scraped.
  - At least one review on the listing describes product photography, so the owner can hide a review from the site.
  - Ratings stay out of structured data: Google does not show stars for a business's reviews on its own site.
- **Kept by the owner's decision (17 December 2026):** the GeM carousel picture, which says "Trusted by 500+ businesses", and the five stars on client letters.
- **Enquiry alerts** go to the address already on the site. `info@tatvaconsultancy.in`, kept as one setting.

## 6. Still needed

None of these block Phase 1.

1. **"Track your application in real time through our portal"** is removed, because no such portal exists in this project.
2. **MSME limits and other regulated facts** checked before republishing.
3. **Render logs**, to find out why the live backend is not responding and since when visits have been missing.
4. **Google Places API key** for live reviews.
