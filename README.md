# AppBazaar

A digital marketplace where developers and studios sell software, apps, SaaS products, website templates, AI tools and services, and buyers pay and download what they bought.

**Live site: [appbazaar-web.onrender.com](https://appbazaar-web.onrender.com)**

Built with **Spring Boot 3 (Java 21)**, **PostgreSQL** and **React (Vite)**.

![Home page](docs/screenshots/home.png)

## Features

- **Registration fee.** Buyers are free. App/software sellers and game developers pay ₹199 once; SaaS developers pay ₹299 once. The admin panel reports confirmed INR registration fees.
- **Email and password login.** Sign up with an email and a password, then confirm the email once with a 6-digit code (it also lets you reset a forgotten password). Codes are stored hashed, expire in 10 minutes, and allow 5 tries. Passwords are hashed with BCrypt and wrong passwords are rate limited.
- **Three roles.** Buyer, seller and admin, with JWT login and role-based access on every endpoint.
- **Seller uploads.** A seller lists a product together with the file buyers will receive (zip, rar, 7z, tar, gz, pdf, apk, jar, txt, md, up to 50 MB); SaaS products have a dedicated category.
- **Admin approval.** New listings wait in an approval queue. The admin can download the file to review it, then approve or reject. Only approved products are public.
- **Cart and checkout.** Prices are always read from the database, never from the browser. Payments use PayPal.
- **Protected downloads.** Only a buyer who paid, the product's seller, or an admin can download a file. Files are stored under random names.
- **Real reviews.** Only buyers of a product can review it. A product's rating is the average of its real reviews.
- **Student projects group.** College and mini projects live together on a Projects page, with a separate Register your project form (tech stack, college, price and file).
- **Games.** Game source code and playable game builds have their own Games page and a Sell your game form. Selling game accounts, keys, in-game items or pirated games is not allowed.
- **Account page.** Every user can see their account details, change their display name and change their password.
- **Search and filters**, light and dark theme, and a responsive layout.

| Seller upload | Admin approval | Buyer downloads |
|---|---|---|
| ![Seller](docs/screenshots/seller.png) | ![Admin](docs/screenshots/admin.png) | ![Orders](docs/screenshots/orders.png) |

## How it works

```mermaid
flowchart LR
  S[Seller uploads product + file] --> Q[Pending approval]
  Q -->|admin approves| L[Live in marketplace]
  Q -->|admin rejects| X[Removed]
  L --> B[Buyer pays]
  B --> D[Buyer downloads file]
  D --> R[Buyer leaves a review]
```

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Java 21, Spring Boot 3.3, Spring Security, Spring Data JPA (Hibernate), JJWT |
| Database | PostgreSQL |
| Frontend | React 18, React Router, Vite |
| CI | GitHub Actions (builds backend and frontend on every push) |

## Run it locally

You need Java 21, Maven, Node 18 or newer, and PostgreSQL.

1. **Database.** Create an empty database called `appbazaar`. (With Docker you can run `docker compose up -d` instead.)
2. **Backend.**
   ```
   cd backend
   mvn spring-boot:run
   ```
   Runs on http://localhost:8080. Tables are created automatically.
3. **Frontend.**
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:5173.

On Windows, `start-backend.ps1` and `start-frontend.ps1` do steps 2 and 3 for you.

### Seeded accounts

The admin account is created on first startup with the configured `ADMIN_PASSWORD`.
Sample sellers and listings require `SEED_DEMO_DATA=true`. Seeded seller accounts receive random passwords.

Everyone logs in with email and password. New buyers and sellers sign up on the Log in page ("Create an account"). Admin accounts cannot be created from the website.

### Configuration

Set these as environment variables.

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASS` | localhost, `postgres`, `postgres` | PostgreSQL connection |
| `JWT_SECRET` | Required | Set a random value of at least 32 UTF-8 bytes |
| `ADMIN_PASSWORD` | Required | Set a strong password of at least 16 characters and at most 72 UTF-8 bytes |
| `SEED_DEMO_DATA` | `false` | Set to `true` locally to create demo sellers and listings |
| `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET` | empty | PayPal app credentials. Both are required to enable PayPal |
| `PAYPAL_BASE` | PayPal sandbox | Set to `https://api-m.paypal.com` for live payments |
| `FRONTEND_URL` | `http://localhost:5173` | Where PayPal sends the buyer back |
| `CASHFREE_CLIENT_ID`, `CASHFREE_CLIENT_SECRET` | empty | Cashfree payment credentials for registration fees |
| `CASHFREE_MODE` | `sandbox` | Use `sandbox` for local testing; set `production` with live Cashfree credentials for live INR payments |
| `CASHFREE_API_VERSION` | `2025-01-01` | Cashfree Payments API version |
| `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | empty | SMTP server that sends login codes. Empty means the code is printed in the backend console (development only) |
| `MAIL_FROM` | `no-reply@appbazaar.local` | Sender address (use your Gmail address with Gmail) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `UPLOAD_DIR` | `./uploads` | Folder for uploaded files when no cloud storage is set |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` | empty | S3-compatible cloud storage for product files (needed on free hosting) |
| `BREVO_API_KEY` | empty | Sends login emails over HTTPS (needed on hosts that block SMTP) |

## Registration payments with Cashfree

Registration fees are ₹199 for app/software sellers and game developers, ₹299 for SaaS developers, and free for buyers. The amount is selected and checked by the backend, not accepted from the browser. Cashfree sandbox is enabled only for a localhost frontend so test payments cannot unlock accounts on the hosted production site. For live registration payments, use approved live Cashfree credentials and set `CASHFREE_MODE=production` on the backend.

## Marketplace checkout with PayPal

Payments are unavailable until PayPal is configured. To test PayPal:

1. Go to developer.paypal.com, log in with a PayPal account, open **Apps & Credentials**, switch to **Sandbox**, and create an app. Copy its **Client ID** and **Secret**.
2. Start the backend with `PAYPAL_CLIENT_ID` and `PAYPAL_SECRET` set. `start-backend.ps1` asks for them.
3. Product cart checkout opens the PayPal payment page. Pay with a **sandbox personal account** (Developer dashboard, Testing tools, Sandbox accounts). Registration checkout is Cashfree in INR.

The server only counts a payment after asking PayPal that the order is completed, for the right amount and the right account, and it rebuilds the amount from its own product prices. PayPal sends the buyer back to `FRONTEND_URL` (default `http://localhost:5173`). For live payments set `PAYPAL_BASE=https://api-m.paypal.com` with live credentials, and add PayPal webhooks so orders are created even if the buyer closes the tab.

UPI payments have been removed. New registration and product payments use PayPal when valid PayPal credentials are configured; otherwise checkout stays disabled.

## API

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/signup/verify` | public (sign-up with email code) |
| POST | `/api/auth/login` | public (email and password) |
| POST | `/api/auth/forgot`, `/api/auth/reset` | public (password reset with email code) |
| GET | `/api/products?q=&category=` | public (live products only) |
| GET | `/api/products/{id}` | public |
| POST | `/api/products` (multipart: name, category, price, description, file) | seller |
| GET | `/api/products/mine` | seller |
| GET, POST | `/api/products/{id}/reviews` | read: public. Write: buyer who paid |
| GET | `/api/auth/fee-info` | public |
| GET | `/api/payments/config` | public |
| POST | `/api/payments/fee-session`, `/api/payments/order-session`, `/api/payments/confirm` | logged in (PayPal on) |
| GET | `/api/orders/mine` | logged in |
| GET, PUT | `/api/account/me` | logged in (details, display name) |
| POST | `/api/account/password` | logged in (change password) |
| GET | `/api/files/{productId}` | buyer who paid, the seller, or admin |
| GET | `/api/admin/stats`, `/api/admin/pending` | admin |
| POST | `/api/admin/products/{id}/approve` | admin |
| DELETE | `/api/admin/products/{id}` | admin (pending only) |

## Project structure

```
backend/    Spring Boot API (model, repo, security, web, storage)
frontend/   React app (pages, auth and cart context, API helper)
docs/       Screenshots used in this README
```

## Deploy for free

See [DEPLOY.md](DEPLOY.md): Render (backend and frontend), Neon (database), Supabase Storage (product files) and Brevo (login emails).

## Roadmap

- PayPal webhooks for production, and Razorpay for payments in rupees
- Prices in cents, to support amounts like $9.99
- Email notifications for orders and approvals (the mail setup for login codes is already in place)
- More integration tests for the API and main user flows

## Author

Built by Ashish Patil as a full-stack portfolio project.

Try it live: [AppBazaar](https://appbazaar-web.onrender.com)

Released under the [MIT License](LICENSE).
