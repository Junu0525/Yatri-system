# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Connected to the backend
This app no longer uses `mock.js` data or localStorage. Everything comes from the Express API in `../moksha-backend`.

- `src/api.js` – fetch helper (adds the JWT), `payBooking()` for eSewa/Khalti, small formatting helpers.
- `src/context/AppContext.jsx` – loads data from the API into the same `db` shape the pages use, restores the session from the stored token, and exposes `run(fn, okMsg)` + `refresh(...keys)` for mutations.
- In dev, Vite proxies `/api` to `http://localhost:4000` (`vite.config.js`). For a separately hosted API, set `VITE_API` (see `.env.example`).

### Run both
```bash
# terminal 1 – backend (Node 22.13+)
cd moksha-backend && npm install && cp .env.example .env   # set JWT_SECRET
npm run seed && npm run dev                                 # http://localhost:4000

# terminal 2 – frontend
cd digital-moksha-yatraupdated && npm install && npm run dev   # http://localhost:5173
```
Demo logins after `npm run seed` (password `demo123`): pilgrim@demo.com, manager@demo.com, guide@demo.com, admin@demo.com.
Sign-up and password-reset codes are emailed; with no SMTP configured the code is printed in the backend console and shown on the page in development.
Payments need `KHALTI_SECRET` (and eSewa uses its public test credentials in development) in `moksha-backend/.env`; see the backend README.

Still static (not from the API): site detail text, circuit itineraries (`data/circuits.js`), festivals, live darshan, prasad kit descriptions.
