# Deployment

The whole website is one Next.js app: pages, blog, admin area and dashboard. There is no separate backend to host. You need:

- a MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- one host, **either Vercel or Render**, not both

There is one setting to fill in, `MONGODB_URI`.

## 1. Create the database

1. In MongoDB Atlas, create a cluster. Choose Mumbai if it is offered.
2. Under **Database Access**, add a user with a long, generated password made of letters and numbers only. Other characters have to be encoded in the address.
3. Under **Network Access**, allow `0.0.0.0/0`. Vercel and Render connect from changing addresses, so the password is what protects the database.
4. Choose **Connect**, then **Drivers**, and copy the connection string. Put the password in, and the name `tatva` before the `?`:

   ```
   mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/tatva?retryWrites=true&w=majority
   ```

## 2. Fill the database, once

Do this on your own computer, before the first deploy. You need Node.js 20.9 to 24.

1. Clone this repository and run `npm ci`.
2. Create a file named `.env.local` in the project folder, with one line. Git ignores this file.

   ```
   MONGODB_URI=the connection string from step 1
   ```

3. Load the 12 services: `npm run seed`
4. Create the admin account: `npm run admin -- yourname`, then type a password of at least 12 characters.

Running `npm run seed` again never changes services that exist. Do not add `--overwrite` on a live database. Running `npm run admin` again for the same name changes its password.

## 3. Host it

### Option A: Vercel

1. Choose **Add New**, then **Project**, and import the repository. Vercel recognises Next.js, so leave the build settings alone.
2. Under **Environment Variables**, add `MONGODB_URI`.
3. Deploy.

`vercel.json` runs the server in Mumbai, close to the visitors. Vercel's free plan is for [non-commercial use only](https://vercel.com/docs/limits/fair-use-guidelines), so a business website needs a paid plan.

### Option B: Render

1. Choose **New**, then **Web Service**, and connect the repository.
2. Fill in:

   | Field | Value |
   |---|---|
   | Language | `Node` |
   | Region | Singapore, the closest to India |
   | Build command | `npm ci --include=dev && npm run build` |
   | Start command | `npm start` |

3. Under **Environment Variables**, add `MONGODB_URI`.
4. Deploy.

Render's free plan [stops the website after 15 minutes without visitors](https://render.com/docs/free), and the next visitor waits about a minute. Use a paid plan for the live site.

## 4. Connect the domain

Try the site on the address the host gives you first. Then add `tatvaconsultancy.in` and `www.tatvaconsultancy.in` in the host's domain settings, with one redirecting to the other, and make the DNS changes it shows. Leave the domain's `MX` and `TXT` records as they are, so email keeps working.

Once the new site is live, the old website and its backend on Render can be switched off. The new site uses neither them nor their database.

## 5. Check it

- Open the home page, a service page and an address that does not exist.
- Fill in the form on a service page, then send the contact form it leads to. WhatsApp should open a chat with the right number and every detail.
- Sign in at `/admin`, change a service, and check that the website shows the change. Then change it back.
- In `/admin/blogs`, add a draft with a picture. Then archive and delete it.
- In a private window, open three pages. The dashboard should then show one more visitor. Browsers that have signed in to the admin are never counted.
- Download the CSV and the PDF from the dashboard.
- Open `/sitemap.xml` and check that it uses the live domain.
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.

## If something goes wrong

| What you see | What to do |
|---|---|
| The build stops with a MongoDB error | Check `MONGODB_URI` at the host, and that Network Access allows `0.0.0.0/0`. |
| The services are missing | The database was empty during the build. Do step 2, then deploy again. |
| "Too many attempts" when signing in | Wait 15 minutes. After 10 attempts for one username, sign-in pauses for that username. |
| A changed setting has no effect | Deploy again. |

## Good to know

- The public address is `https://tatvaconsultancy.in`, set in `src/lib/site.ts`. To use another domain, set `SITE_URL`, without a trailing slash, before building.
- Enquiries go to the office on WhatsApp. The website does not store or email them.
- The dashboard starts from zero and counts visits with a random code in a cookie. It stores no names, phone numbers, IP addresses or places.
- Pages refresh when something is saved in the admin, and otherwise at most once an hour.
- Blog pictures are stored in MongoDB, so the host needs no file storage.
- Any other host with Node.js 20.9 to 24 works with the same commands as Render.
