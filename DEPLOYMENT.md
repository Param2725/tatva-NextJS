# Deployment

> **Not ready to launch.** The admin area and the blog are still being built. Enquiries are saved, but there is no screen to read them yet (phases 4 to 7 of the plan). Deploying now would remove the existing admin dashboard.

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
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Mail account that sends an alert for each new enquiry. No alerts are sent until `SMTP_HOST` is set. The port is 587 unless set. |
| `SMTP_FROM` | Sender address, if it differs from `SMTP_USER` |
| `CLIENT_IP_HEADER` | Header that holds the visitor's IP address, used to limit repeated form submissions. The default is `x-forwarded-for`. Behind Cloudflare, use `cf-connecting-ip`. |

Alerts go to the `email` address in `src/lib/site.ts`.

## Steps

1. **Back up the existing database** if you are reusing it.
2. Install with `npm ci`.
3. Load the services once. With `MONGODB_URI` in `.env.local`, run `npm run seed`. It never changes services that already exist. Do not pass `--overwrite` on a live database.
4. Build with `npm run build`.
5. Start with `npm start`. Set `PORT` if the host needs a specific port.

Seed before building, because the build saves the pages it finds in the database.

## After deploying

- Open `/`, `/services` and one service page.
- Open an address that does not exist and check that it shows the "page does not exist" screen.
- View the page source of a service and check that its text is there, and that the canonical link uses the live domain.
- Send a test enquiry from a service page. Check that the thank-you message appears, that the `enquiries` collection has one new record, and that the alert email arrives if mail is set up.
- Open `/sitemap.xml` and `/robots.txt` and check that they use the live domain.
- Test the home page and one service page in Google's [Rich Results Test](https://search.google.com/test/rich-results).
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- If the site answers on both `www` and the bare domain, redirect one to the other at the host.

## Good to know

- Pages are pre-rendered and refreshed at most once an hour.
- Without `MONGODB_URI`, a build uses the starter content. The production server still needs it: without it, page refreshes fail with an error in the server log, and visitors keep seeing the starter content.
