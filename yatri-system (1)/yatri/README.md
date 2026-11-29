# Yatri: Digital Moksha Yatra

Digital religious tourism platform for Nepal (booking, guides, community, payments).

```
yatri/
  frontend/   React + Vite website        -> http://localhost:5173
  backend/    Node + Express API (MVC)    -> http://localhost:4000
```

Needs **Node.js 22.13 or newer** (check with `node -v`).

## Easiest: double-click `start.bat` (Windows)
It installs everything the first time, starts the backend and the website, and opens the browser.

## Or run it by hand

1. Open a terminal in the `yatri` folder and run:
   ```
   npm run setup
   ```
   This installs both projects and creates the demo database.
2. Start the backend (keep this terminal open):
   ```
   npm run backend
   ```
3. Open a **second** terminal in `yatri` and start the website:
   ```
   npm run frontend
   ```
4. Open http://localhost:5173

Next time you only need steps 2 and 3.

## Demo logins (password `demo123`)
`pilgrim@demo.com`, `manager@demo.com`, `guide@demo.com`, `admin@demo.com`

## Sign-up OTP

- **Right now (works immediately):** when you create an account, the 6-digit code is shown on the sign-up screen and printed in the backend terminal.
- **To get the code in your Gmail inbox:**
  1. Turn on 2-Step Verification: https://myaccount.google.com/security
  2. Create an App Password: https://myaccount.google.com/apppasswords (name it "Yatri"). Google shows 16 letters.
  3. Open `backend/.env` (a hidden file; in VS Code use File > Open Folder). Remove the `#` from the 6 email lines and paste the 16 letters after `SMTP_PASS=`.
  4. Stop the backend (Ctrl+C) and run `npm run backend` again.
  5. Check it works: `cd backend` then `npm run check -- --online --email your@gmail.com`

  Use the **App Password**, never your normal Gmail password, and never upload `.env` to GitHub.

## Backend structure (MVC)
`backend/src/routes` (URLs) -> `controllers` (logic) -> `models` (SQL), plus `services`.
Full explanation: `backend/docs/ARCHITECTURE.md`.

## Tests
`npm test` runs 241 automated backend checks.
