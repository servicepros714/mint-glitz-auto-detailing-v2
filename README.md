# Mint Glitz Auto Detailing

Vite + React 18 booking site. Booking calendar in Cloudflare D1, payments through Stripe PaymentIntents, hosted on Cloudflare Pages via GitHub Actions.

- Business: Mint Glitz Auto Detailing, Fullerton, CA, (714) 515-7991
- Site `source` tag: `mintglitz`
- Booking ID prefix: `MGL-`
- Worker name: `mintglitz-detailing-worker`
- Pages project name: `mint-glitz-auto-detailing`

## 1. Run it locally (Windows CMD)

```
cd mint-glitz-auto-detailing
npm install
npm run dev
```

With `VITE_API_URL` empty, the calendar and "I'll pay later" work against localStorage so you can click through the whole flow. Card payment needs the Worker.

## 2. Push to GitHub

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/servicepros714/mint-glitz-auto-detailing.git
git push -u origin main
```

After the first `npm install`, commit `package-lock.json` too. Then you can change `npm install` to `npm ci` in `.github/workflows/deploy.yml`.

## 3. Cloudflare Pages

1. Dashboard > Workers & Pages > Create > Pages > Upload assets. Name the project `mint-glitz-auto-detailing` and upload any small file so the project exists.
2. GitHub repo > Settings > Secrets and variables > Actions. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (account you pick for this site).
3. Every push to `main` builds and deploys. `public/_redirects` handles SPA routing.
4. Add the custom domain under the Pages project > Custom domains.

## 4. Cloudflare Worker (dashboard, no CLI)

1. Workers & Pages > Create > Worker. Name it `mintglitz-detailing-worker`. Paste in `worker/index.js`.
2. Settings > Bindings > D1 database. Variable name `DB`. Pick the shared bookings database for the account. The Worker creates the table with `IF NOT EXISTS` and scopes every query by `source = 'mintglitz'`.
3. Settings > Variables and Secrets:
   - `STRIPE_SECRET_KEY` (secret): your `sk_live_...` key
   - `ALLOWED_ORIGIN` (text, optional): your site origin, e.g. `https://yourdomain.com`
   - `ADMIN_TOKEN` (secret, optional): only needed if the admin dashboard PATCHes bookings
4. Copy the Worker URL into `.env.local` as `VITE_API_URL` (no trailing slash), and your `pk_live_...` key as `VITE_STRIPE_PUBLISHABLE_KEY`. Commit and push.
5. Visit `<worker-url>/api/health`. You should see `{"ok":true,"source":"mintglitz"}`.

## 5. Check against your Sleek Finish Worker before going live

I built this from your standards but did not have the Sleek Finish Worker in front of me. Confirm these match, since the shared admin dashboard depends on them:

- Table name is `bookings` (`TABLE` at the top of `worker/index.js`)
- `time` is stored as a label like `8:00 AM`, and `date` as `yyyy-MM-dd`
- New bookings get `status = 'Confirmed'` (`DEFAULT_STATUS`)
- Price and Stripe PaymentIntent id live in `notes` (there is no price or payment_intent column), like `Total $235 | Coupon PREPAY | Stripe pi_...`
- PATCH `/api/bookings/:id` accepts only `reschedule_date, reschedule_time, original_date, original_time, notes2` and requires `Authorization: Bearer <ADMIN_TOKEN>`

## Things to edit

- `src/config/site.js`: phone, city, `serviceAreas` (placeholder nearby cities, confirm them), slot hours, lead time
- Home page copy assumes mobile detailing at the customer's address
- Add real Google reviews as a new home section when you have them
