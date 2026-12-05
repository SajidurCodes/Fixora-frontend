# Fixora Frontend

An English-language home services application built with Next.js App Router, React, Tailwind CSS and shadcn/ui components. The public experience pairs architectural photography with motion, translucent surfaces, and three persistent themes. Dedicated workspaces handle customer bookings, technician visits, and administration.

![Fixora home page in dark mode](docs/landing-desktop.jpg)

[Mobile preview](docs/landing-mobile.jpg)

## Run on Windows

Extract the archive into your projects directory. Open Command Prompt in the extracted folder.

```bat
cd /d "C:\Github 2\Fixora\fixora-frontend"
copy .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:3000. The landing page and theme switcher work before signing in. The catalog reads the existing Fixora backend. A new or empty catalog shows an empty state. The editorial cards on the landing page search the catalog by keyword.

| Environment variable | Purpose |
|---|---|
| FIXORA_API_URL | Server-side backend URL including /api/v1. Defaults to https://fixora-backend-teal.vercel.app/api/v1. Use http://localhost:5000/api/v1 for a local backend. |
| NEXT_PUBLIC_GOOGLE_CLIENT_ID | Public Google OAuth Web client ID. Use the same ID as GOOGLE_CLIENT_ID on the backend. Set it before building. |

## Account and payment setup

- **Email accounts:** Register as a customer or technician. Copy the single-use verification token from the email into the verification screen. Technician applications include a document upload.
- **Google sign-in:** In Google Cloud, add http://localhost:3000 and your eventual frontend HTTPS origin to the web client's authorized JavaScript origins. Enter the public client ID in .env.local and restart. Google Identity Services supplies the ID token to Fixora's existing Google login endpoint. Existing email/password accounts follow the backend's account-linking rules.
- **Stripe:** Set FRONTEND_URL on the backend to the frontend origin used for your test. Checkout redirects to /payments/success or /payments/cancel. The success screen reads the actual payment state. The signed webhook stays at the backend's /api/v1/payments/webhook endpoint. For local testing with a local backend, start the Stripe CLI listener as described in the backend guide. A hosted backend uses its hosted Stripe webhook.
- **Uploads:** The browser sends multipart form data to the same-origin proxy. Keep each request under 4 MB. Cloudinary credentials, SMTP passwords, signing secrets and database URLs belong on the backend.
- **Locale:** The interface is in English. Visit times display in the browser's local time zone. Technician weekly hours use Asia/Dhaka and amounts use USD, matching the existing scheduling and payment rules.

## Product surfaces

| Route | Capabilities |
|---|---|
| / | Editorial landing page, search, featured service topics, booking guide and technician application |
| /services and /technicians | Search, filter, paginate, open details, read reviews and view published availability |
| /login, /register, /register/technician | Password and Google sign-in, customer registration, technician application |
| /verify, /forgot, /reset | Verify email and recover a password |
| /workspace | Account-specific navigation and protected data |
| Customer workspace | Manage profile and addresses, request and reschedule visits, add photos, pay, review and dispute |
| Technician workspace | Update profile and availability, resubmit rejected documents, accept or decline assignments and record job progress |
| Admin workspace | Dashboard totals, user management, document verification, service catalog, assignments, refunds, disputes and audit events |

See [API coverage](./API-COVERAGE.md) for the 55 backend operations and where they are used.

## Project layout

- app/ contains the landing page, application routes, theme styles, and the server-side API proxy.
- components/ contains the catalog, auth flows, role workspaces, and forms.
- components/ui/ contains the customized shadcn/ui button and accordion primitives.
- lib/transport.js handles API envelopes, errors and access-token renewal. The proxy stores tokens in HTTP-only cookies and strips them from browser response bodies.
- public/ contains self-hosted photography and fonts. Source credits are in [ASSETS.md](./ASSETS.md).
- tests/ contains Playwright journeys and an isolated HTTP fixture. Running these tests creates no records on the deployed Fixora backend.

## Verification

```bat
npm run build
npx playwright install chromium
npm test
```

To preview the production build yourself, run `npm start`. The browser tests start separate servers on ports 3180 and 3181. Set CHROMIUM_PATH only if using an existing compatible Chromium installation.

## Vercel

Import this folder as its own repository, select the **Next.js** preset, and keep the root directory at the project root. Set the two frontend environment variables above. After deployment, update the backend's FRONTEND_URL and CORS_ORIGINS and the Google client's authorized JavaScript origins. Redeploy any project whose configuration changed.

To verify the live integration, sign in with a test customer, create an address, and complete one booking across all three roles. Confirm Stripe marks the payment SUCCEEDED and the booking PAID. Browser fixture tests exercise the frontend independently of your Google, Stripe, Cloudinary and email accounts.
