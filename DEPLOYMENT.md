# Deployment

The whole website is one Next.js app: pages, blog, admin area and dashboard. There is no separate backend to host. You need:

- a MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- one host, **either Vercel or Render**, not both
- this repository in your own GitHub account (next section)
- access to the DNS settings of `tatvaconsultancy.in`, which the client can give you

There is one setting to fill in, `MONGODB_URI`.

The demo at `tatva-next-js.vercel.app` has its own database with made-up visits. Create a new database for the live site, and do not copy the demo's.

## Get the code

Everything is on the `main` branch. The other branches are finished work that is already merged into it.

Vercel lets only the [owner of a personal repository](https://vercel.com/docs/git/vercel-for-github) import it, so being added as a collaborator is not enough. Use one of these:

- **Transfer.** The current owner opens the repository's **Settings**, then **Danger Zone**, then **Transfer**. Accept the email from GitHub within one day, or it expires.
- **Your own copy.** Get added as a collaborator, create an empty private repository in your account, then run:

  ```bash
  git clone https://github.com/Param2725/tatva-NextJS.git
  cd tatva-NextJS
  git remote set-url origin https://github.com/YOUR-NAME/YOUR-REPOSITORY.git
  git push -u origin main --tags
  ```

## 1. Create the database

1. In MongoDB Atlas, create a cluster. Choose Mumbai if it is offered.
2. Under **Database Access**, add a user with a long, generated password made of letters and numbers only. Other characters have to be encoded in the address.
3. Under **Network Access**, allow `0.0.0.0/0`. Vercel and Render connect from changing addresses, so the password is what protects the database.
4. Choose **Connect**, then **Drivers**, and copy the connection string. Put the password in, and the name `tatva` before the `?`:

   ```text
   mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/tatva?retryWrites=true&w=majority
   ```

## 2. Fill the database, once

Do this on your own computer, before the first deploy. You need Node.js 20.9 to 24.

1. Clone your repository, if you have not yet, and run `npm ci` in its folder.
2. Create a file named `.env.local` in the project folder, with one line. Git ignores this file.

   ```text
   MONGODB_URI=the connection string from step 1
   ```

3. Load the 12 services, 7 client reviews and 3 starter blog posts: `npm run seed`. The posts arrive as drafts, for you to publish after the first deploy.
4. Create the main admin: `npm run admin -- yourname`, then type a password of at least 12 characters. The main admin adds everyone else in `/admin/users`.

Running `npm run seed` again never changes services, reviews or posts that exist. Do not add `--overwrite` on a live database. Running `npm run admin` again with the name of an account changes its password, which also helps if the main admin forgets it.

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
   | Health Check Path, under Advanced | `/api/health` |

3. Under **Environment Variables**, add `MONGODB_URI`.
4. Deploy.

Render's free plan [stops the website after 15 minutes without visitors](https://render.com/docs/free), and the next visitor waits about a minute. Use a paid plan for the live site.

## 4. Connect the domain

Try the site on the address the host gives you first. Then add `tatvaconsultancy.in` and `www.tatvaconsultancy.in` in the host's domain settings, with one redirecting to the other, and make the DNS changes it shows. Leave the domain's `MX` and `TXT` records as they are, so email keeps working.

Keep the old website and its backend running for a week after the switch, so you can go back to them (see "Going back" below). Then switch them off. The new site uses neither them nor their database.

## 5. Check it

- Open `/api/health`. It should show `{"status":"ok"}`. If it shows `database unreachable`, the site cannot reach MongoDB.
- Open the home page, a service page and an address that does not exist.
- Fill in the form on a service page, then send the contact form it leads to. WhatsApp should open a chat with the right number and every detail.
- Sign in at `/admin`, change a service, and check that the website shows the change. Then change it back.
- In `/admin/reviews`, check that the 7 client reviews are there.
- In `/admin/users`, add a user who can open only Blogs. Sign in as them in a private window, and check that the menu shows nothing else. Then delete the user.
- In `/admin/blogs`, read the 3 starter posts, add cover pictures if you like, and publish them.
- Add a draft post with a picture. Then archive and delete it.
- In a private window, open three pages. The dashboard should then show one more visitor. Browsers that have signed in to the admin are never counted.
- Download the CSV and the PDF from the dashboard.
- Open `/sitemap.xml` and check that it uses the live domain.
- Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- Optional: point a free uptime monitor, such as [UptimeRobot](https://uptimerobot.com/), at `/api/health`. It warns you when the site or its database stops answering.

## Changing the site later

- **Services, blog posts, reviews and users** are changed in `/admin`. No deploy is needed.
- **Code:** push to `main`, and the host deploys it by itself. Before pushing, run `npm run typecheck`, `npm run lint` and `npm test`. The [README](README.md) explains how to run the site on your computer and where things are.

## If something goes wrong

| What you see | What to do |
|---|---|
| The build stops with a MongoDB error | Check `MONGODB_URI` at the host, and that Network Access allows `0.0.0.0/0`. |
| Vercel blocks a deploy because of the commit author | On a private repository, the author of the latest commit must [own the Vercel account or be in its team](https://vercel.com/docs/deployments/troubleshoot-project-collaboration). Make a commit of your own and push it: `git commit --allow-empty -m "Deploy"`. |
| The services or client reviews are missing | The database was empty during the build. Do step 2, then deploy again. |
| "Too many attempts" when signing in | Wait 15 minutes. After 10 attempts for one username, sign-in pauses for that username. |
| A changed setting has no effect | Deploy again. |
| `/api/health` shows `database unreachable` | Check `MONGODB_URI` and Network Access as above, and that the Atlas cluster is not paused. |

## Going back

- **A deploy broke the site.** On Vercel, open **Deployments**, find the last one that worked and choose **Instant Rollback**. On Render, open the service's **Events**, find the last deploy that worked and choose **Rollback**. Then fix the code and deploy again.
- **The new site has to go.** In the first week, point the domain's DNS back to the old website. The old site never used the new database, so nothing needs undoing.
- **Content was changed by mistake.** Archived services, posts and reviews can be restored in the admin. Deleting is permanent, so the admin asks you to type the name first. The free Atlas plan keeps no backups. To keep a copy, run `mongodump --uri "<MONGODB_URI>"` from [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/) now and then, or use a paid Atlas plan, which makes backups by itself.

## Good to know

- The public address is `https://tatvaconsultancy.in`, set in `src/lib/site.ts`. To use another domain, set `SITE_URL`, without a trailing slash, before building.
- Enquiries go to the office on WhatsApp. The website does not store or email them.
- The dashboard starts from zero and counts visits with a random code in a cookie. It stores no names, phone numbers, IP addresses or places.
- There is one main admin, who opens everything and manages users. Everyone else opens only what is ticked for them. If accounts were made before there were users, the oldest one becomes the main admin by itself.
- Pages refresh when something is saved in the admin, and otherwise at most once an hour.
- Blog pictures are stored in MongoDB, so the host needs no file storage.
- Any other host with Node.js 20.9 to 24 works with the same commands as Render.
- `/api/health` answers 200 when the site can reach the database and 503 when it cannot. It shows nothing else.
- Without `MONGODB_URI`, the site still builds and runs with the 12 starter services. Blog posts, signing in and the dashboard need the database, so this is only for trying the site out.
