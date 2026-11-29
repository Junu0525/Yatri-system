# Go-live checklist

Work top to bottom. `npm run check` (add `-- --online`) tells you what is still red.

## 1. Accounts you must create (nobody else can do these for you)
- [ ] **Email (SMTP)** (step by step in `docs/EMAIL-SETUP.md`): Brevo, Mailgun, SendGrid, Amazon SES or your own mail server. Put `SMTP_HOST/PORT/SECURE/USER/PASS` and `MAIL_FROM` in `.env`. Without it **nobody can register** (the code is only printed in the server log).
      Test: `npm run check -- --online --email you@yourmail.com`
- [ ] **SMS** (optional but useful in Nepal): Sparrow SMS or Aakash SMS account, or any provider through `SMS_PROVIDER=webhook`. Test: `npm run check -- --sms 98XXXXXXXX`
- [ ] **eSewa merchant account**: get your production `ESEWA_PRODUCT_CODE` and `ESEWA_SECRET`. In production the live eSewa addresses are used automatically.
- [ ] **Khalti merchant account**: get the live secret key (`KHALTI_SECRET`, from admin.khalti.com). Sandbox keys come from test-admin.khalti.com.
- [ ] **Cards**: not built in. Ask eSewa and Khalti whether cards are enabled on your merchant accounts. A separate card processor would be a new integration.

## 2. Prove the payments (only real transactions count)
1. With sandbox keys and `NODE_ENV=development`, pay one booking with eSewa and one with Khalti, then confirm both show **Paid**.
2. Fail a payment on purpose (cancel on the gateway page) and confirm the booking stays **Unpaid** and can be paid again.
3. Switch to live keys, `NODE_ENV=production`. Make one real payment of NPR 10 on each gateway and confirm it shows **Paid**.
4. Cancel that booking, then as admin open **Refunds**, send the money back from the gateway dashboard and record it (`PATCH /api/admin/refunds/:bookingId`).

## 3. Server settings
- [ ] `NODE_ENV=production`, a long random `JWT_SECRET` (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- [ ] `CLIENT_ORIGIN`, `FRONTEND_URL`, `BACKEND_URL` are your real **https** addresses; `TRUST_PROXY=1` behind nginx/Render/Railway
- [ ] Persistent disk for `moksha.db`, `uploads/` and `backups/` (on Render/Railway/Heroku the default disk is wiped on every deploy)
- [ ] Back up off the server too (copy `backups/` somewhere else daily)

## 4. Clean data
- Brand-new database: `ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed:prod`
- Database that already has demo data: `npm run purge-demo` (dry run), then `npm run purge-demo -- --yes`. Create your real admin first.
- Review the prices and names of the sample services in the admin dashboard.

## 5. Final
- [ ] `npm run check -- --online` shows no FAIL
- [ ] `npm test` passes
- [ ] Register a new account with a real email address and complete a booking end to end
