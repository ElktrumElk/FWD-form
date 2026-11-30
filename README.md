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
  api/register/route.ts        POST endpoint (form-data or JSON)
  page.tsx                     Page composition only
  layout.tsx                   Root layout + metadata
components/
  form/                        Reusable label, input, error primitives
  registration/fields/         One file per form field
  registration/                Form, status, submit button, sidebar, section
  program/                     Hero, stats, roadmap pieces
  site/                        Header, footer, brand
  ui/                          Container, section, heading, card
  icons/                       One file per SVG icon
lib/
  config/                      Program details and environment access
  db/                          Neon HTTP client, schema, capacity-safe insert
  email/                       Brevo client and thank-you email builder
  mappers/                     FormData/JSON → typed input
  services/                    Registration orchestration
  types/                       Shared types and initial form state
  validation/                  Zod schema and server validation
```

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
