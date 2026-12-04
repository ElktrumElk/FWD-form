# Fullstack Web Development — Registration

A responsive Next.js registration page for a fullstack web development program.
The roadmap is **HTML → CSS → JavaScript → React → Node.js → Databases**, the fee
is **LE 1000**, there are **20 slots**, and enquiries go to **033285333**.

## Setup

1. Install dependencies: `npm install`
2. Fill in `.env.local` using `.env.example` as the template.
3. Start the app: `npm run dev`

Environment variables:

| Variable                            | Purpose                                                       |
| ----------------------------------- | ------------------------------------------------------------- |
| `DATABASE_URL`                      | Neon connection string. Queries use HTTPS via Neon's serverless driver; the table is created on demand. |
| `BREVO_API_KEY`                     | Brevo API key used for the automatic confirmation email.       |
| `BREVO_SENDER_EMAIL`                | Verified Brevo sender address.                                 |
| `BREVO_SENDER_NAME`                 | Display name for the confirmation email sender.                |
| `NEXT_PUBLIC_SITE_URL`               | Domain used in canonical/OG tags, `sitemap.xml`, and `robots.txt`. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console token rendered as a meta tag.              |
| `ADMIN_USERNAME`                    | Username for the private admin panel.                          |
| `ADMIN_PASSWORD_HASH`               | One-way scrypt hash of the admin password (never the raw password). |
| `ADMIN_SESSION_SECRET`              | Optional secret for signing the admin session cookie. Falls back to a value derived from `ADMIN_PASSWORD_HASH`. |
| `ADMIN_NOTIFICATION_EMAILS`         | Optional comma-separated payment notification recipients. Defaults to the two admin addresses. |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | Optional, for stable Server Actions across deployments.        |

On success, Brevo sends two emails: a thank-you message to the registrant and a
notification with the registration details to the owners
(`festinacole373@gmail.com`, `favmac007@gmail.com`). Registration is still
saved if either email fails; the failure is logged on the server and never
shown as a registration failure to the user.

## Structure

```
app/
  actions/register.ts          Server Action used by the form
  admin/                       Private login, dashboard, and admin actions
  api/register/route.ts        POST endpoint (form-data or JSON)
  page.tsx                     Page composition only
  layout.tsx                   Root layout + metadata
components/
  admin/                       Login form and email composers
  form/                        Reusable label, input, error primitives
  registration/fields/         One file per form field
  registration/                Form, status, submit button, sidebar, section
  program/                     Hero, stats, roadmap pieces
  site/                        Header, footer, brand
  ui/                          Container, section, heading, card
  icons/                       One file per SVG icon
lib/
  auth/                        Password hashing and admin session cookies
  config/                      Program details and environment access
  db/                          Neon HTTP client, schema, capacity-safe insert
  email/                       Brevo client and email builders
  mappers/                     FormData/JSON → typed input
  services/                    Registration orchestration
  types/                       Shared types and initial form state
  validation/                  Zod schema and server validation
proxy.ts                       Redirects /admin when no session cookie exists
```

## Admin panel

The private admin panel lives at `/admin`. It is intentionally not linked from
the public site, is excluded in `robots.txt`, and sends `noindex` metadata. Open
`/admin/login` directly to sign in.

Admin credentials come from the environment:

1. Pick a username and put it in `ADMIN_USERNAME`.
2. Generate a password hash and add the printed line to `.env.local`:

   ```bash
   npm run admin:hash -- "choose-a-strong-password"
   ```

3. Optionally add a dedicated `ADMIN_SESSION_SECRET` (recommended for
   production):

   ```bash
   openssl rand -base64 32
   ```

4. Restart the dev server and open `/admin/login`.

The password is stored only as a scrypt hash in the environment, never as plain
text. The generated hash uses `:` separators because Next.js expands `$` inside
`.env` files. Restart the dev server after changing any admin environment
variable. After signing in, the panel lists every registered participant with their
name, email, phone number, date of birth, address, and registration time. Each
row has a **Respond** button that opens a composer and sends a direct email to
that participant, plus a **Delete** button that permanently removes the
registration from the database after confirmation. Unpaid participants also
have a **Mark paid** button. Marking someone paid records the payment time,
sends them an automatic receipt, and emails a copy to the admin notification
addresses. Paid participants show a green **Paid** badge with the payment date.
The **Email everyone** button sends a separate copy of a broadcast message to
every registered email address. All admin actions verify the signed, HTTP-only
session cookie on the server before changing data or sending anything.

## API

`POST /api/register` accepts either `multipart/form-data` or JSON with the keys
`fullName`, `email`, `dateOfBirth`, `phoneNumber`, and `address`. Responses use
`201` on success, `409` when the cohort is full or the email is duplicated,
`422` for validation errors, and `500` for unexpected failures.

## SEO

`app/layout.tsx` exports Google-ready metadata: a keyword-rich title and
description, contact and Sierra Leone location tags, canonical and alternate
links (including a direct `/#register` link), Open Graph/Twitter cards, and
index/follow robots directives. JSON-LD `Course` structured data is rendered by
`components/seo/structured-data.tsx`. Crawlers can read `/sitemap.xml` and
`/robots.txt` (the API route is disallowed). Set `NEXT_PUBLIC_SITE_URL` to your
real domain before deploying so all absolute URLs are correct. Google Search
Console verification is handled by the `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
meta tag, so the `fwd` DNS name can remain a Vercel CNAME instead of a TXT
record.

## Troubleshooting registration

Run `npm run db:check` to test the connection and `npm run db:migrate` to
create/verify the table explicitly (the app also does this on first submit). The
app uses Neon's serverless driver, so queries travel over HTTPS instead of raw
PostgreSQL TCP port 5432. Transient `ETIMEDOUT` / `ENETUNREACH` failures are
retried automatically (three 30-second attempts with short backoff, covering
Neon waking a paused compute). If all
attempts fail, the machine running Next.js cannot reliably reach the Neon host
over HTTPS (firewall, IP allowlist, paused database, or blocked network). The
form always shows a friendly message; technical details are logged on the
server only.

## Test the owner alert

Run `npm run email:test` to send a clearly marked test notification to both
owner addresses using the configured Brevo sender. If Brevo returns `401`, add
the machine's public IP to **Brevo dashboard > Security > Authorised IPs** and
run the command again.

## NEXT_SERVER_ACTIONS_ENCRYPTION_KEY

Next.js encrypts Server Action references and closed-over variables at build
time. By default the key is generated per build, which is fine for local dev
and a single instance. For self-hosting with multiple instances or rolling
deployments, set one stable base64-encoded 32-byte key everywhere:

```bash
openssl rand -base64 32
```

Put the output in `.env.local` (and in your hosting provider's environment
variables) as `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=<generated value>`. It is
unrelated to database connectivity.
