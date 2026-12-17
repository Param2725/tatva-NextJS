# Deployment

> **Not ready to launch.** The features are complete, but the last checks of phases 7 and 8 of the plan are still to be done.

## Requirements

- Any host that runs Node.js 20.9 or newer. Nothing in the code depends on a particular host.
- A MongoDB database, such as MongoDB Atlas, that accepts connections from the host.
- Internet access during the build, to fetch the font.

## Environment variables

Set these before building. `.env.example` has the same list.

| Variable | Required | Purpose |
|---|---|---|
| `SITE_URL` | Yes | Public address without a trailing slash, for example `https://tatvaconsultancy.in`. Canonical links, the sitemap and social previews use it, so set it before building. |
| `MONGODB_URI` | Yes | Connection string including the database name |

Optional, read when the server starts:

| Variable | Purpose |
|---|---|
| `CLIENT_IP_HEADER` | Header that holds the visitor's IP address, used to limit sign-in attempts and to look up the visitor's city. The default is `x-forwarded-for`. Behind Cloudflare, use `cf-connecting-ip`. |

Enquiries go to the office on WhatsApp, at the number in `src/lib/site.ts`. The site does not store or email them.

## Visitor figures

- The site counts its own visits and stores them in the `visits` collection. A cookie with a random ID tells browsers apart. No name, phone number, email or IP address is stored with a visit.
- The city comes from the headers of Vercel, Netlify or Cloudflare. On Cloudflare, turn on the managed transform "Add visitor location headers". When the host sends no city, the server asks `ipapi.co`, as the old website did. That sends the visitor's IP address to that service, and its free plan has a daily limit, after which cities show as "Unknown".
- Visits from the old website appear on the dashboard only after step 7 below.

## Steps

1. **Back up the existing database** if you are reusing it.
2. Install with `npm ci`.
3. Load the services once. With `MONGODB_URI` in `.env.local`, run `npm run seed`. It never changes services that already exist. Do not pass `--overwrite` on a live database.
4. Build with `npm run build`.
5. Start with `npm start`. Set `PORT` if the host needs a specific port.
6. Create the first admin account. With the live `MONGODB_URI` in `.env.local`, run `npm run admin -- <username>` and type a password of at least 12 characters. Then sign in at `/admin`. Running it again for the same name changes the password and signs that account out everywhere.
7. If the database holds visits from the old website, stop the old backend, then run `npm run visits:upgrade` once with the live `MONGODB_URI` in `.env.local`. It adds the fields that the dashboard needs and changes nothing else. It is safe to run twice.

Seed before building, because the build saves the pages it finds in the database.

## After deploying

- Open `/`, `/services` and one service page.
- Open an address that does not exist and check that it shows the "page does not exist" screen.
- View the page source of a service and check that its text is there, and that the canonical link uses the live domain.
- Fill in the form on a service page, then send the contact form it leads to. Check that WhatsApp opens a chat with the right number and that the message holds every detail.
- Sign in at `/admin`, change a service, and check that the website shows the change. Then change it back.
- In `/admin/blogs`, add a draft post with a picture, and check that the picture uploads. Then archive and delete the draft.
- In a private window, open three pages and send the contact form. Then open `/admin` in your normal browser and check that the dashboard shows one more visitor and one WhatsApp click, with the right city. Browsers that have signed in to the admin are never counted.
- Download the CSV and the PDF from the dashboard.
- Open `/sitemap.xml` and `/robots.txt` and check that they use the live domain.
- Test the home page and one service page in Google's [Rich Results Test](https://search.google.com/test/rich-results).
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- If the site answers on both `www` and the bare domain, redirect one to the other at the host.

## Good to know

- Pages are pre-rendered. They refresh when something is saved in the admin, and otherwise at most once an hour.
- Pictures in blog posts are stored in MongoDB as WebP, so the host needs no file storage. The host must accept request bodies of 4 MB on `/admin/pictures`.
- Without `MONGODB_URI`, a build uses the starter content. The production server still needs it: without it, page refreshes fail with an error in the server log, and visitors keep seeing the starter content.
