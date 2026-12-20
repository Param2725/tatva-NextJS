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
| Blog editor | Tiptap, saved as checked JSON and never as HTML | Headings, lists, links, images, tables |
| Image uploads | Resized to WebP, stored in MongoDB, served from a cached route | No extra account, works on any host |
| Hosting | Not our decision: another person deploys | The app runs on any Node host (`npm run build`, `npm start`) with MongoDB and a few environment variables |

Unused packages (MUI, Emotion, react-dnd, react-slick and others) and the unused 46-file UI kit are dropped. Today the app really uses only React, the router, `lucide-react` and `recharts`.

### Structure

```
src/app/(site)/            home, about-us, contact, services, services/[slug], blogs, blogs/[slug]
src/app/admin/login/
src/app/admin/(panel)/     overview, services, blogs, visitors
src/app/api/               track, whatsapp, media, admin export
src/app/sitemap.ts  robots.ts  not-found.tsx
src/components/            site/, admin/, shared/
src/lib/                   db, auth, analytics, seo, validation
src/models/                Visit, Service, Post, Media, Redirect
scripts/seed.ts            loads the 12 services, and the starter blog posts as drafts
```

### Data

- **Service**: title, slug, short description, icon, features, price label, order, status (draft, published, archived), SEO title and description, and ordered content sections.
- **Service sections**: text, card grid, steps, table, checklist, two-column, FAQ. These cover every layout on the current 12 pages, including the ISO comparison table and MSME classification.
- **Post**: title, slug, excerpt, cover and alt text, body, category, author, suggested service, status, published date, SEO fields.
- **WhatsApp click**: stored with the visits. Holds the service, page and time, plus the source, device and random visitor ID of that visit, so filters and the click rate work. No name, phone number, email or message.
- **Visit**: page, service, source, device, browser, anonymous visitor ID, session ID and a bot flag. No IP address or place.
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
- [x] Structured data: ProfessionalService, WebSite, Service and BreadcrumbList. BlogPosting was added in Phase 5.
- [x] Real 404s, permanent redirects for moved pages, `/admin` set to noindex. Admin will write the redirects when a slug changes.
- [x] Optimised images and a self-hosted font

**Result (local production build, December 2026):** Lighthouse mobile scores 99 to 100 for performance and 100 for SEO on the pages tested. All pages show their text with JavaScript blocked. Structured data passed a local check of required fields. Run Google's Rich Results Test once the site is live.

**Known gap:** accessibility scores 94 to 96 because white text on the brand orange has low contrast. The colours were kept as they were in the original design.

### Phase 3. Enquiries that arrive (done)
- [x] Service page form leads to `/contact` with name, email, phone and service filled in, to add a message
- [x] Contact form opens WhatsApp with a structured message ready, so the visitor only has to press send
- [x] Personal details pass through session storage, never the site's URL
- [x] The form keeps what was typed, says to press send in WhatsApp, and offers a link and the phone number if WhatsApp did not open
- [x] Works before the page's JavaScript has loaded, through `/api/whatsapp`

**Changed on 17 December 2026 at the owner's request:** enquiries were first saved to the database with an optional email alert. Both were removed, and enquiries now go only to WhatsApp. The site therefore cannot tell whether a visitor pressed send, and keeps no list of enquiries.

### Phase 4. Admin foundation and service management (done)

- [x] New admin shell, secure login, and a permission check in every server action
- [x] Service list: search, filter, reorder, publish or unpublish
- [x] Add and edit with section builder, SEO fields, unsaved-change warning and preview
- [x] Delete moves to archive with restore; permanent delete needs a second confirmation
- [x] Header, footer, homepage, contact dropdown and sitemap all read from this one list

**Done when:** a new service added in admin appears everywhere on the site without a deploy.

**Result (local production build, 17 December 2026):** a test service appeared on the homepage, services page, contact form, footer and sitemap without a rebuild. The editor preview matches the live page for all 12 services. Checked at 375, 768 and 1440 px and reviewed against web interface guidelines.

### Phase 5. Blogs (done)
- [x] `/blogs` with categories and pagination, `/blogs/[slug]` with related posts and a link to a relevant service
- [x] Admin list, create, edit, preview, publish, unpublish, delete
- [x] Cover and inline image upload with required alt text
- [x] Blog link in the navigation, posts in the sitemap, RSS feed

**Done when:** create, edit, publish and delete all work end to end, and drafts are not reachable publicly.

**Result (local production build, 17 December 2026):** posts were created, edited, renamed, published, unpublished, archived and deleted through the admin, with pasted text, tables, links and pictures. Drafts and unpublished posts return 404. Old addresses of renamed posts redirect. Checked at 375, 768, 1024 and 1440 px.

**Changed from the plan:** tags were left out, because categories already group the posts. No posts were written: `/blogs` says so, and stays out of search results and the sitemap until the first one is published.

### Phase 6. Dashboard
Overview, in the order an owner needs it:
- [x] **Key numbers:** visitors, WhatsApp clicks (times a form opened WhatsApp) and click rate; each compared with an equal previous period
- [x] **Trend:** visitors and WhatsApp clicks over time, with today, 7, 30, 90 day and custom ranges
- [x] **By service:** views, WhatsApp clicks and click rate, to show which services draw interest
- [x] **Sources, pages, devices:** clicking any row filters the whole dashboard
- [x] Live visitor count kept. Latest activity and the CSV/PDF export follow the selected range and filters

Accuracy rules:
- [x] All days use India time; "today so far" compares with yesterday up to the same hour
- [x] Server clock, bot filtering, and admin visits excluded
- [x] Visitors counted by anonymous ID; sessions end after 30 minutes idle
- [x] Comparisons only when the whole period before was counted
- [x] Last-updated time always visible, and failed refreshes say so
- [x] Every metric has a short definition, and tests with known data check every figure

**Removed to keep deployment simple (owner's decision, 17 December 2026):** city tracking, every use of IP addresses, and the import of the old website's visits. The dashboard starts from zero with the new database.

**Added while building:** visits (sessions) as a fourth key number, a table view of the chart, a sort on the services table, and a list of the latest activity.

**Done when:** figures match direct database counts for the same range.

### Phase 7. UI polish
The public site keeps its original look. This phase fixes faults and does not redesign.
- [x] `DESIGN.md` written from the original look
- [x] Label pills, badge pills, heading dashes and long dashes removed
- [x] New blog and admin pages match `DESIGN.md`
- [x] Keyboard access, focus states, contrast and reduced motion on every page. The original orange and cyan stay below the contrast guideline, as `DESIGN.md` notes
- [x] Checked at 320, 375, 768 and 1440 px, then reviewed against web interface guidelines

### Phase 8. Handover
Deployment is done by someone else. Our job ends with code they can deploy without asking us questions.
- [x] Full test pass: clean install, build, types, lint, forms, admin, links
- [x] No host-specific code; builds without a database connection
- [x] `.env.example` lists every variable with a one-line explanation
- [x] `DEPLOYMENT.md`: requirements, variables, database seed, first admin login, checks after launch, rollback
- [x] Health check at `/api/health`
- [x] Notes for the deployer: own database, switch the domain, submit the sitemap to Search Console, retire the old Render backend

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
- **Copyright and trademark check (18 December 2026).** The banner and hero pictures are Tatva's own designs, the fonts and code use free licences, nothing is embedded from other sites, and a spot check found no service text copied from other websites. Confirmed by the owner: all 23 client logos are real clients, TATVA is a registered trademark (so the ® stays), and the writers of the client letters agreed to publication.
- **Starter blog posts (18 December 2026).** Three original posts in `src/content/posts/`, on Udyam registration, GeM seller registration, and choosing between a private limited company, LLP and OPC. Facts were checked against official sources in December 2026. They load as drafts for the owner to review and publish.
- **Client reviews (18 December 2026).** They are stored in the database and managed in `/admin/reviews`. The K B Industries letter was removed at the owner's request. Letters from Balmer Lawrie Van Leer and The Supreme Industries were added. The Sahitya Mudranalaya letter was already on the site.
- **Users (20 December 2026).** By the owner's choice there is exactly one main admin, who adds, renames, blocks and deletes users in `/admin/users`, sets their passwords, and ticks what each may open: Dashboard, Services, Blogs or Reviews. People with Blogs may publish and delete posts. Everyone can change their own password in `/admin/account`. The server checks access on every page, action and download, and `tests/access.test.ts` fails if one is added without a check.
- **Enquiries** go to the WhatsApp number already on the site, kept as one setting in `src/lib/site.ts`. No email or database copy.

## 6. Still needed

None of these block Phase 1.

1. **"Track your application in real time through our portal"** is removed, because no such portal exists in this project.
2. **MSME limits and other regulated facts** checked before republishing.
3. **Render logs**, to find out why the live backend is not responding and since when visits have been missing.
4. **Google Places API key** for live reviews.
