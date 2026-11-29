# Sending real emails (sign-up codes, password reset, approvals)

Until you do this, the sign-up screen shows the 6-digit code on the page ("development only") because no email can leave the server.
Once the settings below are in `moksha-backend/.env`, the code is **emailed** and the on-screen box disappears.

## Option A: Gmail (quickest for testing, about 500 emails a day)
1. Open https://myaccount.google.com/security and turn on **2-Step Verification** (required).
2. Open https://myaccount.google.com/apppasswords, create an app password named "Moksha Yatra". Google shows 16 letters. Copy them without spaces.
3. In `moksha-backend/.env` set (use your own address):
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=youraddress@gmail.com
   SMTP_PASS=abcdefghijklmnop
   MAIL_FROM="Digital Moksha Yatra <youraddress@gmail.com>"
   ```
   `SMTP_PASS` is the 16-letter app password, **not** your Gmail password. Gmail always sends from the address you log in with.
4. Stop the backend (Ctrl+C) and start it again: `npm run dev`.
5. Test it: `npm run check -- --online --email youraddress@gmail.com` should say "SMTP login works" and "test email sent". Then try creating an account on the website.

## Option B: for the real launch
Use a transactional service so emails come from your own domain and do not land in spam: **Brevo** (free 300/day), **Mailgun**, **SendGrid** or **Amazon SES**. They all give you the same four values (host, port, user, password). Put them in the same `SMTP_*` settings, set `MAIL_FROM` to an address on your domain, and add the SPF/DKIM records the service tells you to.

## What people will see
- **Create account:** a branded email with the code. The code expires after 10 minutes and works once.
- **Forgot password:** the same, with a reset code.
- **Temple or guide approved by the admin:** an email with a **Set your password** button.
- If the mail server is down, sign-up shows "We could not send the email" instead of pretending it worked. On a live server (`NODE_ENV=production`) with no SMTP set, sign-up says email is not set up.

## If it does not arrive
- Check the spam folder first.
- `npm run check -- --online` shows whether the SMTP login works.
- Gmail: "Username and Password not accepted" means you used your normal password. Create the app password in step 2.
