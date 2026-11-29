# Moksha Yatra Backend

Node.js (v22.13 or newer) + Express + SQLite API for the Digital Moksha Yatra frontend. Everything the React app keeps in `mock.js` / localStorage now has a real endpoint.

## Run
```bash
npm install
cp .env.example .env     # set JWT_SECRET
npm run seed             # demo data (safe to run again: only fills empty tables; --force wipes and reseeds)
npm run dev              # http://localhost:4000
npm test                 # 98 API + 27 payment + 33 capacity/refund + 66 platform + 17 email checks (241 in total)
```
Demo logins (password `demo123`): pilgrim@demo.com, manager@demo.com, guide@demo.com, admin@demo.com.
Without SMTP settings, email codes are printed in the server console (and returned as `devCode` when NODE_ENV is not production).

## Endpoints
Send `Authorization: Bearer <token>` for anything marked 🔒.

| Area | Endpoint |
|---|---|
| Auth | `POST /api/auth/send-otp` `{email, purpose: "register"\|"reset"}` · `POST /api/auth/register` `{name,email,phone,password,otp}` · `POST /api/auth/login` `{id,password}` · `POST /api/auth/reset-password` `{email,otp,password}` · 🔒 `GET/PATCH/DELETE /api/auth/me` (DELETE needs `{password}`, pilgrims only) · 🔒 `POST /api/auth/change-password` |
| Catalog | `GET /api/sites` · `GET /api/sites/:id` (includes `profile`) · `GET /api/services?siteId=` · `GET /api/settings/public` · `GET /api/content/circuits` · `GET /api/content/faqs` |
| Wishlist | 🔒 `GET /api/saved` · `PUT/DELETE /api/saved/:siteId` |
| Itineraries | 🔒 pilgrim `GET/POST /api/itineraries` `{title,start,days,stops}` · `DELETE /api/itineraries/:id` |
| Bookings | 🔒 `GET /api/bookings` (scoped by role) · `GET /api/bookings/:id` · `POST /api/bookings` (pilgrim) · `PATCH /api/bookings/:id/status` · `PATCH /api/bookings/:id/guide-response` (guide) |
| Guides | `GET /api/guides?tradition=&region=&type=&language=&q=&available=1&escort=1&remote=1` · `GET /api/guides/:id` (with reviews) · `POST /api/guides/:id/messages` (contact form, public) · 🔒 `POST /api/guides/:id/reviews` (after a completed, accepted booking) · 🔒 guide `GET/PATCH /api/guides/me/profile` · `GET /api/guides/me/messages` · `PATCH /api/guides/me/messages/:id` |
| Applications | `POST /api/applications/guide` (public form) · 🔒 `POST /api/applications/site` and `GET /api/applications/site/mine` (a logged-in Site Manager account sends this from the manager dashboard; an admin approves it) |
| Community | `GET /api/community/discussions?type=trending\|qa\|companions&category=&q=` · `GET /api/community/discussions/:id` · 🔒 `POST /api/community/discussions` · `POST .../:id/replies` · `POST .../:id/vote` (toggle) · `DELETE .../:id` · `DELETE /api/community/replies/:id` · `POST .../discussions/:id/report` · `POST /api/community/replies/:id/report` · `GET /api/community/circles` · 🔒 `POST/DELETE /api/community/circles/:id/join` · 🔒 `POST /api/community/scholar-questions` · `GET .../scholar-questions/mine` · guide/admin `GET .../scholar-questions` · `PATCH .../scholar-questions/:id/answer` |
| Site manager | 🔒 `GET/PUT /api/manager/profile` · `GET/POST /api/manager/team` · `DELETE /api/manager/team/:id` · `GET /api/manager/earnings` · `GET/POST /api/manager/payouts` · `POST/PATCH /api/services` · `POST/DELETE /api/sites/:id/closed-dates` · `PATCH /api/reviews/:id/reply` (admin can pass `?siteId=`) |
| Other | 🔒 `GET /api/notifications` · `PATCH /api/notifications/read-all` · 🔒 `POST /api/reviews` · `POST /api/tour-requests` · `POST /api/inquiries` · 🔒 `GET /api/my/tour-requests` |
| Admin | 🔒 `GET /api/admin/users` · `PATCH .../users/:id/status` · `.../role` · `GET .../stats` · `.../audit` · `.../tour-requests` · `.../inquiries` · `PATCH .../settings` · `GET/PATCH .../guide-applications[/:id]` · `GET/PATCH .../site-applications[/:id]` (`{status:"Approved"\|"Rejected"}`) · `GET/PATCH .../reports[/:id]` (`Removed`\|`Dismissed`) · `GET/PATCH .../payouts[/:id]` (`Paid`\|`Rejected`) · `POST/DELETE .../content/:circuits\|faqs` · `POST /api/admin/sites` · `PATCH .../sites/:id` (`{active:false}` unlists) |

### How the new parts behave
- **Approving a guide application** creates the guide account (or promotes an existing pilgrim) and a public guide profile. **Approving a site application** creates the site and its profile and links it to the applicant's Site Manager account (they sign up first, with `role: "manager"`, and have no site until approved). New guide accounts get a random password and an email telling the person to use *Forgot password* to choose one.
- **Reviews** (site and guide) need a real completed booking. Guide ratings are calculated from stored reviews.
- **Earnings** count only bookings that are `Paid` and `Confirmed`/`Completed`. The temple's net is the offering amount; the platform fee and the guide fee are not the temple's money. A manager can have one pending payout; an admin marks it `Paid` after sending the money.
- **Deleting an account** erases the person's details but keeps bookings and payments (needed for accounting).
- **Unlisting a site** hides it and blocks new bookings; sites are never deleted because bookings point to them.
- Reports from the community feed the admin moderation screen; "Remove content" hides the post or reply.

### Capacity limits and refunds
- **Capacity:** a service can have `capacity` (max pilgrims per day, empty = unlimited). Set it with `POST /api/services` or `PATCH /api/services/:id` (`{capacity: 40}` or `{capacity: null}`). `POST /api/bookings` returns `409` when the date is full or has too few places left. Cancelled and rejected bookings free their places. Public: `GET /api/services/:id/availability?date=YYYY-MM-DD` returns `{capacity, booked, remaining, closed}` for the booking form.
- **Refunds:** when a *paid* booking is cancelled or rejected (or is paid after it was cancelled), a refund is queued automatically (`refundStatus: "Pending"`, full amount) and the admin is notified. The admin sends the money through the gateway dashboard, then records it: `GET /api/admin/refunds[?status=Pending]` and `PATCH /api/admin/refunds/:bookingId` `{reference, amount?}` (amount defaults to the full amount; a partial refund is allowed). Bookings expose `refundStatus` (`""`, `Pending`, `Refunded`) and `refundAmount`; `GET /api/admin/stats` includes `pendingRefunds`. Refunds are not sent through eSewa/Khalti automatically.

## Running it for real (see docs/GO-LIVE.md for the full checklist)

| Command | What it does |
|---|---|
| `npm run check` | Go-live readiness report: secrets, URLs, demo accounts, email, SMS, payment mode, backups. `-- --online` also contacts SMTP / eSewa / Khalti, `-- --email you@x.com` and `-- --sms 98XXXXXXXX` send a real test. Exits 1 on any FAIL. |
| `npm run seed:prod` | Clean launch database: 8 shrines + services + circuits/FAQ + one admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. No demo data. Empty databases only. |
| `npm run purge-demo` | Dry run of removing the demo data from an existing database. Add `-- --yes` to do it (a backup is made first; real users are never touched). `-- --keep-community` keeps the sample discussions. |
| `npm run migrate` | Shows every schema migration and applies pending ones (the server also does this on start; an existing database is backed up first). |
| `npm run backup` | Saves a copy to `BACKUP_DIR` now. The server also backs up every `BACKUP_EVERY_HOURS` (default 24) and keeps the newest `BACKUP_KEEP` (14). Copy them off the server too. |
| `npm run restore -- backups/moksha-....db` | Puts a backup back (stop the server first; the old file is kept as `*.before-restore`). |

**Schema changes:** add a new `{ version, name, up() }` at the END of `MIGRATIONS` in `src/db.js`. Never edit an old one.

### Uploads
`POST /api/uploads` (multipart, field `file`, optional `purpose=document|image`). JPG, PNG, WebP or PDF up to `UPLOAD_MAX_MB`, checked by file content, stored under random names. **Documents** (ID and registration papers) are private: only an admin or the uploader can open `GET /api/uploads/:id/file`, so the admin screen must fetch it with the login token and show it as a blob. **Images** (`purpose=image`, managers/admins only) are public. Attach documents by sending `files: [uploadId, ...]` (max 5) to `POST /api/applications/guide` or `/site`; the admin lists return `files: [{id,name,mime,size,url}]`. A manager sets the temple picture with `PUT /api/manager/site-image {uploadId}`. Files never attached to an application are removed after 24 hours.

### Pagination
Every list endpoint accepts `?page=2&limit=25` (limit max 200). The total comes back in the `X-Total-Count` header (also `X-Page`, `X-Per-Page`). Without them you still get the whole list, capped at 1000 rows with `X-Truncated: true`, so existing screens keep working.

### SMS
Set `SMS_PROVIDER` (`sparrow`, `aakash` or `webhook`, see `.env.example`). Pilgrims are texted when a booking is confirmed or rejected, when a payment arrives and when a refund is sent. Password reset accepts `channel: "sms"` on `POST /api/auth/send-otp`. Only Nepali mobiles (98/97...) are texted unless `SMS_ALLOW_INTL=1`. The Sparrow and Aakash calls follow those providers' public docs but could not be tried against the live services from here: run `npm run check -- --sms 98XXXXXXXX` once with your account. The `webhook` provider is covered by automated tests.

### Health
`GET /api/health` returns `{ok, features: {email, sms, esewa, khalti, backups}}` (esewa/khalti are `off`, `sandbox` or `live`; no secrets).

## Payments (eSewa + Khalti)
| Endpoint | Purpose |
|---|---|
| 🔒 `POST /api/payments/initiate` `{bookingId, gateway: "esewa"\|"khalti"}` | Starts a payment. Amount always comes from the DB. eSewa returns `{method:"POST", url, fields}` to auto-submit as a hidden form. Khalti returns `{method:"GET", url}` to redirect to. |
| `GET /api/payments/esewa/callback` · `/esewa/failure` · `/khalti/callback` | The gateways redirect the browser here. The server verifies with the gateway, then redirects to `/payment/success?booking=ID` or `/payment/failed?booking=..&site=..&service=..` on your frontend. |
| 🔒 `POST /api/payments/bookings/:id/verify` | Re-checks open attempts (use when the user closed the tab before the redirect). |
| 🔒 `GET /api/payments` (admin) | All payment attempts. |

How it stays safe: a booking becomes `Paid` only after the server asks eSewa's status API / Khalti's lookup API and the amount matches what is stored in our database. The redirect URL, the eSewa callback signature and Khalti's query string are never trusted on their own. Replays are harmless, and unknown `pidx`/`transaction_uuid` values are rejected.

Setup: sandbox works with just `KHALTI_SECRET` in `.env` (eSewa uses its public test credentials in development). In production set `ESEWA_PRODUCT_CODE`, `ESEWA_SECRET`, `KHALTI_SECRET`, the production URLs in `.env.example`, and a public `BACKEND_URL` (gateways must be able to redirect to it).
Test accounts: eSewa ID 9806800001 to 9806800005, password `Nepal@123`, token `123456`. Khalti sandbox: see test-admin.khalti.com.
Run `npm run test:payments` for 27 automated checks against fake gateways (forged callbacks, wrong amounts, replays, access control).

Frontend helper (replace the demo "Pay" button in `Booking.jsx`):
```js
export async function payBooking(bookingId, gateway) {           // gateway: "esewa" | "khalti"
  const p = await api("/payments/initiate", { method: "POST", body: { bookingId, gateway } });
  if (p.method === "GET") return (window.location.href = p.url);
  const form = Object.assign(document.createElement("form"), { method: "POST", action: p.url });
  Object.entries(p.fields).forEach(([k, v]) => form.append(Object.assign(document.createElement("input"), { type: "hidden", name: k, value: v })));
  document.body.append(form); form.submit();
}
```
The booking must be created first (`POST /api/bookings`), then call `payBooking(booking.id, "esewa")`. Card payments are not supported and return a clear error.

## Security built in
- Passwords hashed with bcrypt; JWT sessions (7 days); suspended users are blocked on every request.
- Prices (offering, guide fee, platform fee, total) are calculated on the server. The frontend cannot set them.
- Role checks on every route; managers can only touch their own site; pilgrims only see their own bookings.
- Registration always creates a `pilgrim`. Roles can only be changed by an admin.
- OTP codes are hashed, expire in 10 minutes, and allow 5 attempts.

## Before going live
1. **Email**: set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (see `.env.example`). `nodemailer` is installed by `npm install`. Codes are never printed in production. A Nepal SMS provider can be added in `src/mailer.js`.
2. **Secrets**: use a long random `JWT_SECRET`. Never commit `.env` or the `.db` files; rotate any key that was shared in a zip.
3. **Payments**: test eSewa and Khalti in their sandboxes (see above), then switch to live keys.
4. **Proxy**: behind nginx/Render/Railway set `TRUST_PROXY=1` so rate limits see real visitor IPs.
5. **Database**: SQLite is fine for one server. Back up `moksha.db`, or move to PostgreSQL if you scale out.
6. **Demo content**: seeded vote counts, circle member counts and demo guides are sample data. Remove them (or start from an empty DB without `npm run seed`) before launch.

## Connecting the React app
1. In the frontend add `.env`: `VITE_API=http://localhost:4000/api`
2. Replace `AppContext` pieces one by one. Suggested order: auth → sites/services → bookings → payment → guides → community → dashboards.
3. Helper:
```js
const API = import.meta.env.VITE_API;
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(localStorage.token && { Authorization: "Bearer " + localStorage.token }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
```

| Frontend (mock) | Backend |
|---|---|
| `login`, `register`, `resetPassword`, `logout` | `/auth/login`, `/auth/send-otp` + `/auth/register`, `/auth/send-otp` + `/auth/reset-password`, drop the token |
| `db.services`, `siteList` | `/sites`, `/sites/:id`, `/services` |
| `Booking.jsx` submit and Pay | `POST /bookings`, then `POST /payments/initiate` |
| `guides` array in `Guides.jsx` | `GET /guides`, `GET /guides/:id`, `POST /guides/:id/messages` |
| `RegisterGuide.jsx`, `dashboard/ManagerApply.jsx` | `POST /applications/guide`, `POST /applications/site` |
| `discussions`, `replies`, votes, circles, "Ask a scholar" | `/community/...` |
| Admin queues (`guideApps`, `siteApps`, `reports`, `audit`, `content`) | `/admin/guide-applications`, `/admin/site-applications`, `/admin/reports`, `/admin/audit`, `/content/*` + `/admin/content/*` |
| Manager (`siteProfiles`, `team`, `payouts`, earnings) | `/manager/profile`, `/manager/team`, `/manager/payouts`, `/manager/earnings` |
| `itineraries`, `saved` | `/itineraries`, `/saved` |

Notes: user and guide ids are numbers (the mock used `"U1"`). Booking `email` is the pilgrim's email. Dates are `YYYY-MM-DD`. Notification and report times come back as server timestamps; format them in the browser.

## Messages (chat)
🔒 `GET /api/messages/threads` · `GET /api/messages/contacts?q=` · `GET /api/messages/unread` · `GET|POST /api/messages/with/:userId`
Two-way chat between pilgrims, guides and site managers (table `chat_messages`). Starting a chat is limited by role
(pilgrim to guide or listed site manager; guide to site manager or to a pilgrim who booked that guide; site manager to a guide
or to a pilgrim who booked at the site); replying inside an existing chat is always allowed. Admins do not use chat.
