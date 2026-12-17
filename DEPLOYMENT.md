# Deployment

> **Not ready to launch.** The admin area manages services and blog posts, but the visitor dashboard is still being built. See phases 6 and 7 of the plan. Deploying now would remove the existing admin dashboard.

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
| `CLIENT_IP_HEADER` | Header that holds the visitor's IP address, used to limit admin sign-in attempts. The default is `x-forwarded-for`. Behind Cloudflare, use `cf-connecting-ip`. |

Enquiries go to the office on WhatsApp, at the number in `src/lib/site.ts`. The site does not store or email them.

## Steps

1. **Back up the existing database** if you are reusing it.
2. Install with `npm ci`.
3. Load the services once. With `MONGODB_URI` in `.env.local`, run `npm run seed`. It never changes services that already exist. Do not pass `--overwrite` on a live database.
4. Build with `npm run build`.
5. Start with `npm start`. Set `PORT` if the host needs a specific port.
6. Create the first admin account. With the live `MONGODB_URI` in `.env.local`, run `npm run admin -- <username>` and type a password of at least 12 characters. Then sign in at `/admin`. Running it again for the same name changes the password and signs that account out everywhere.

Seed before building, because the build saves the pages it finds in the database.

## After deploying

- Open `/`, `/services` and one service page.
- Open an address that does not exist and check that it shows the "page does not exist" screen.
- View the page source of a service and check that its text is there, and that the canonical link uses the live domain.
- Fill in the form on a service page, then send the contact form it leads to. Check that WhatsApp opens a chat with the right number and that the message holds every detail.
- Sign in at `/admin`, change a service, and check that the website shows the change. Then change it back.
- In `/admin/blogs`, add a draft post with a picture, and check that the picture uploads. Then archive and delete the draft.
- Open `/sitemap.xml` and `/robots.txt` and check that they use the live domain.
- Test the home page and one service page in Google's [Rich Results Test](https://search.google.com/test/rich-results).
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- If the site answers on both `www` and the bare domain, redirect one to the other at the host.

## Good to know

- Pages are pre-rendered. They refresh when something is saved in the admin, and otherwise at most once an hour.
- Pictures in blog posts are stored in MongoDB as WebP, so the host needs no file storage. The host must accept request bodies of 4 MB on `/admin/pictures`.
- Without `MONGODB_URI`, a build uses the starter content. The production server still needs it: without it, page refreshes fail with an error in the server log, and visitors keep seeing the starter content.
