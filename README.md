# Muhia Wa Maingi: Official Website

React + Tailwind CSS site with a small Express server that:

- pulls the **latest YouTube episodes automatically** (public RSS feed, no API key, refreshed every 20 min)
- powers an **admin page at `/admin`** where Muhia can add/edit/reorder brands (with logo upload), update follower counts, social links and contact email
- saves **contact-form enquiries**, which show up in an inbox on the admin page with a Reply button

## Run locally

```bash
npm install
npm run dev
```

- Website: http://localhost:5173
- Admin:   http://localhost:5173/admin (default password `muhia-admin`)

## Deploy on Render

1. Push this folder to a GitHub repo.
2. Render → New → Web Service → pick the repo (or use **Blueprint** with `render.yaml`).
   - Build command: `npm install --include=dev && npm run build`
   - Start command: `npm start`
3. Environment variables:

| Key | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A strong password for Muhia's admin page |
| `GITHUB_TOKEN` | Fine-grained GitHub token with **Contents: Read and write** on this repo |
| `GITHUB_REPO` | `your-github-username/your-repo-name` |
| `GITHUB_BRANCH` | `main` |
| `VITE_ADMIN_PATH` | *(optional)* a secret admin address, e.g. `/mwm-studio-4821` (default `/admin`) |

### Why the GitHub token?

> **Keep the repo private.** Enquiries (names + emails of people who contact Muhia) are saved in `data/enquiries.json`.


Render's free plan wipes the server's disk on every restart, so brand edits saved to a file would disappear.
With `GITHUB_TOKEN` + `GITHUB_REPO` set, every save from `/admin` is committed to `data/site.json` in the repo,
so it's permanent. Commits include `[skip render]` so they don't trigger a redeploy.
Without those variables the site still works, but edits only last until the next restart.

## Optional variables

- `YOUTUBE_CHANNEL_ID`: defaults to `UC0dh507-Aqm9WQIg1vnhW9A`
- `YOUTUBE_HANDLE`: defaults to `Muhiawamaingipodcast` (used to find the channel if the id ever fails)

## Where things live

- `src/components/`: page sections (Hero, Brands, About, LatestVideos, Services, Contact)
- `src/admin/Admin.jsx`: the admin dashboard
- `data/site.json`: editable content (brands, stats, socials, contact)
- `data/enquiries.json`: contact form messages (created automatically)
- `server/`: API: `/api/site`, `/api/videos`, `/api/login`
- `public/muhia-cutout.webp`: background-removed hero photo
- `public/muhia.jpg`: original photo (used as a fallback in About)

## Security built in

- Admin is **switched off in production** unless `ADMIN_PASSWORD` (12+ characters) is set.
- 5 wrong passwords from one IP → locked out for 15 minutes. Failed attempts are logged in Render's logs.
- Logging in gives an 8-hour session token; the password is never stored in the browser. "Log out" ends the session.
- Security headers (CSP, HSTS, clickjacking protection), small request size limits, no error details shown to visitors.
- All links saved from admin are cleaned (only `http/https` allowed), so no script links can be injected.
- Contact form: consent checkbox, honeypot + rate limit against spam bots, enquiries auto-deleted after 12 months.
- Admin page is hidden from search engines (`noindex`).

## Privacy / legal

- `/privacy` has a plain-language privacy policy written with Kenya's Data Protection Act, 2019 in mind. **Have MWM Network review it.**
- Keep the GitHub repo private (enquiries are stored there).
