# Deployment

> **Not ready to launch.** Enquiry storage, the blog and the admin area are still being built (phases 3 to 7 of the plan). Deploying now would remove the existing admin dashboard.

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
- Open `/sitemap.xml` and `/robots.txt` and check that they use the live domain.
- Test the home page and one service page in Google's [Rich Results Test](https://search.google.com/test/rich-results).
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- If the site answers on both `www` and the bare domain, redirect one to the other at the host.

## Good to know

- Pages are pre-rendered and refreshed at most once an hour.
- Without `MONGODB_URI`, a build uses the starter content. The production server still needs it: without it, page refreshes fail with an error in the server log, and visitors keep seeing the starter content.
