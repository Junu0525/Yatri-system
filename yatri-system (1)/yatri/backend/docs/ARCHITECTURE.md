# Backend architecture (MVC + services)

Request flow: **Route → (middleware) → Controller → Model → Database**

| Layer | Folder | Responsibility | Must NOT contain |
|---|---|---|---|
| Routes | `src/routes/*.routes.js` | Map a URL + HTTP method to a controller function; attach middleware such as `requireAuth("admin")` | Business logic, SQL |
| Controllers | `src/controllers/*.controller.js` | Read the request, validate input, apply rules, call models, send the response (status code + JSON) | SQL |
| Models | `src/models/*.model.js` | All SQL for one area (users, bookings, guides ...). Return plain rows | `req` / `res`, HTTP status codes |
| Services | `src/services/*.js` | Logic shared by controllers or talking to the outside world: OTP rules, eSewa/Khalti checks, payment settlement | `req` / `res` |

Shared infrastructure stays in `src/`: `db.js` (connection, migrations, helpers), `auth.js` (JWT + `requireAuth`), `mailer.js`, `sms.js`, `uploads.js`.

## Example: "create account" (OTP by email)
1. `routes/auth.routes.js`        `POST /api/auth/send-otp` → `authController.sendOtp`
2. `controllers/auth.controller.js` validates the email, calls `issueOtp()`, sends the email with `sendMail()`
3. `services/otp.service.js`      makes the 6-digit code, hashes it, checks attempts and expiry
4. `models/otp.model.js`          the SQL on the `otps` table
5. `POST /api/auth/register` → `register()` → `checkOtp()` → `Users.createPilgrim()` (`models/user.model.js`)

## Where things are
| Area | Route file | Controller | Model |
|---|---|---|---|
| Sign-up, login, my account | auth.routes | auth.controller | user.model, otp.model |
| Temples, services, closed dates, saved | catalog.routes | catalog.controller | catalog.model |
| Bookings | booking.routes | booking.controller | booking.model |
| Payments (eSewa, Khalti) | payment.routes | payment.controller | payment.model (+ services/gateways, payment.service) |
| Guides | guide.routes | guide.controller | guide.model |
| Community, circles, scholar Q&A | community.routes | community.controller | community.model |
| Site manager dashboard | manager.routes | manager.controller | manager.model |
| Admin | admin.routes | admin.controller | admin.model |
| Reviews / notifications / tour requests + inquiries | review / notification / request .routes | matching controllers | review / notification / request .model |
| Public applications, itineraries, uploads | application / itinerary / upload .routes | matching controllers | matching models |

Adding a feature: write the SQL in a model, the rules in a controller function, then one line in the routes file.
