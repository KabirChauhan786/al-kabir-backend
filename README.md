# AL KABIR — Backend

A real server for the AL KABIR storefront: order database, admin dashboard,
email/SMS confirmations, and (when you add real keys) live Razorpay payments.

This single Node.js app serves three things from one place:
- `/` — your storefront (the same design you already saw)
- `/admin` — your order/inventory/customer dashboard
- `/api/*` — the backend that powers both

Because everything is served from one app, there's no separate frontend
hosting to manage, and no CORS configuration needed.

---

## 1. Run it locally first

You'll need [Node.js](https://nodejs.org) 18 or newer installed.

```bash
cd al-kabir-backend
npm install
cp .env.example .env
```

Open `.env` and at minimum set:
```
ADMIN_PASSWORD=pick-something-strong
```

Everything else (Razorpay, email, SMS) can stay blank for now — the app
runs in **dry-run mode** for anything not configured: COD orders work
fully, Razorpay falls back to a simulated payment, and emails/SMS just
get printed to your terminal instead of actually sending.

Then:
```bash
npm start
```

Visit:
- `http://localhost:3000` — the storefront
- `http://localhost:3000/admin` — the dashboard (log in with your `ADMIN_PASSWORD`)

Place a test order (Cash on Delivery works with zero setup) and you
should see it appear instantly in the admin Orders tab, and a "dry run"
email/SMS log printed in your terminal.

---

## 2. What's real vs. what needs your credentials

| Feature | Status |
|---|---|
| Order database (orders, customers, inventory) | ✅ Fully working, no setup needed |
| Admin dashboard (view/update orders, edit stock, see customers) | ✅ Fully working |
| Stock decremented automatically per order | ✅ Fully working |
| COD checkout | ✅ Fully working end-to-end |
| Email confirmations | ⚠️ Works once you add SMTP credentials (see below) |
| SMS confirmations | ⚠️ Works once you add Twilio credentials (see below) |
| Razorpay payments | ⚠️ Works once you add Razorpay keys — signature verification is already implemented correctly |
| Shiprocket shipping | ❌ Not built yet — see "Still pending" at the bottom |

### Getting real credentials
- **Razorpay**: [dashboard.razorpay.com](https://dashboard.razorpay.com) → Settings → API Keys. Put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env`.
- **Email (SMTP)**: Easiest is a transactional email service — SendGrid, Mailgun, Amazon SES, or even Gmail SMTP for low volume. Put the host/port/user/pass in `.env`.
- **SMS (Twilio)**: [twilio.com/console](https://twilio.com/console) → get `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and a `TWILIO_FROM_NUMBER`. For India specifically, MSG91 or Gupshup are often cheaper and faster to deliver than Twilio — if you'd rather use one of those, tell me and I'll swap `services/notify.js`'s `sendSMS()` function to use their API instead; the rest of the app won't need to change.

None of this requires touching the storefront or admin code — just fill in `.env` and restart the server.

---

## 3. Deploying so it's live on the internet

You said you'll connect a domain after — here's the path to get a live URL first, then point your domain at it.

**Recommended: Railway or Render** (both support persistent file storage, which this SQLite database needs — Vercel's serverless functions do *not* keep files between requests, so avoid Vercel for this specific app unless you migrate to a hosted database like Postgres later).

### Railway (simplest)
1. Push this folder to a GitHub repo.
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub repo.
3. Railway auto-detects Node.js and runs `npm install` + `npm start`.
4. Add your `.env` values under the project's **Variables** tab (same keys as `.env.example`).
5. Railway gives you a live URL like `al-kabir-production.up.railway.app` — test it end-to-end before connecting your domain.

### Render (similar, also simple)
1. Push to GitHub.
2. [render.com](https://render.com) → New → Web Service → connect your repo.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables in the dashboard.
5. Render gives you a `.onrender.com` URL to test.

### One important note on the database file
SQLite stores data in a single file (`db/alkabir.db`). On Railway/Render,
make sure you attach a **persistent volume/disk** to that folder — otherwise
your orders could be wiped on redeploy. Both platforms have a simple option
for this in their dashboard (search "volumes" or "disks" in their docs).
If you'd rather not think about this at all, migrating to a hosted Postgres
database (Railway and Render both offer one-click Postgres) is the more
bulletproof long-term option — say the word and I can help migrate the
schema over; it's a small change since the SQL here is simple.

---

## 4. Connecting your domain (once deployed)

1. Buy/own the domain (GoDaddy, Namecheap, Google Domains, etc.).
2. In Railway/Render's dashboard, find **Custom Domain** under your service settings.
3. Add your domain there — they'll give you a CNAME or A record to add.
4. Add that record in your domain registrar's DNS settings.
5. Wait for DNS propagation (usually minutes, sometimes a few hours) and your domain will point straight at this app — storefront, admin, and API all included.

---

## 5. Still pending (not built yet)

- **Shiprocket integration** — pushing confirmed orders to Shiprocket for pickup/tracking is a separate API integration (Shiprocket needs its own account + API credentials). I've left a placeholder for `SHIPROCKET_EMAIL` / `SHIPROCKET_PASSWORD` in `.env.example` but haven't wired the actual API calls yet — happy to build this next once you have a Shiprocket account.
- **Real product photos** — the storefront still shows illustrated tee mockups, not real photos.
- **Customer-facing order tracking page** — right now only the admin dashboard can look up an order; customers can't check status themselves yet.
- **Staff accounts** — there's currently one shared admin password. Fine for one or two people; if you bring on a team, per-user logins would be a sensible upgrade.

---

## 6. Hardening for later (optional, but worth knowing about)

- Admin sessions never expire right now — add expiry/logout-after-inactivity if this matters to you.
- Consider rate-limiting `/api/admin/login` so it can't be brute-forced.
- Consider HTTPS enforcement (Railway/Render both provide this automatically).
- Back up `db/alkabir.db` periodically once real orders start coming in.
